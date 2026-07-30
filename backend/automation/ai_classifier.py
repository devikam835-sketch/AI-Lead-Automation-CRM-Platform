"""
Rule-based inbound lead AI classifier.

Runs automatically after webhook saves when analysis is missing or incomplete.
Optional OpenAI enhancement when OPENAI_API_KEY is configured.
"""

import logging
import re
from collections import Counter

from django.conf import settings

logger = logging.getLogger('automation.ai')

INTENT_RULES = [
    {
        'intent': 'Unsubscribe / Opt-Out',
        'keywords': ['unsubscribe', 'remove me', 'opt-out', 'opt out', 'stop emailing', 'stop sending'],
        'score': 10,
        'sentiment': 'Negative / Rejecting',
        'action': 'Unsubscribe lead and suppress outreach',
    },
    {
        'intent': 'Not Interested',
        'keywords': ['not interested', 'no budget', 'do not plan', "don't plan", 'no longer looking', 'pass for now'],
        'score': 18,
        'sentiment': 'Negative / Declining',
        'action': 'Move to nurture or close lost',
    },
    {
        'intent': 'Meeting Booked',
        'keywords': ['booked a slot', 'scheduled a call', 'calendar invite', 'meeting booked', 'see you on', 'confirmed the meeting'],
        'score': 96,
        'sentiment': 'Positive / Collaborative',
        'action': 'Add to calendar and send prep materials',
    },
    {
        'intent': 'Positive Inquiry',
        'keywords': [
            'interested', 'demonstration', 'demo', 'scale', 'enterprise', 'partnership',
            'looking to', 'would love', 'keen to', 'explore', 'trial', 'onboard',
        ],
        'score': 88,
        'sentiment': 'Positive / Highly Interested',
        'action': 'Send meeting invitation for product demo',
    },
    {
        'intent': 'Question / Pricing',
        'keywords': ['pricing', 'price', 'cost', 'quote', 'licensing', 'seats', 'agents', 'tier', 'plan', 'discount'],
        'score': 82,
        'sentiment': 'Neutral / Objective',
        'action': 'Provide multi-seat pricing quote',
    },
    {
        'intent': 'Vendor Onboarding',
        'keywords': ['soc2', 'compliance', 'vendor', 'procurement', 'security review', 'onboarding', 'rfp'],
        'score': 76,
        'sentiment': 'Formal / Neutral',
        'action': 'Send security and compliance documentation',
    },
    {
        'intent': 'General Question',
        'keywords': ['question', 'how does', 'can you', 'wondering', 'quick question', 'follow up', 'following up'],
        'score': 68,
        'sentiment': 'Neutral / Curious',
        'action': 'Reply with tailored information and CTA',
    },
]

POSITIVE_BOOST = ['urgent', 'asap', 'this quarter', 'q3', 'q4', 'team of', 'enterprise', 'growth']
NEGATIVE_BOOST = ['maybe later', 'next year', 'just browsing']


def is_analysis_complete(analysis):
    if not analysis or not isinstance(analysis, dict):
        return False
    score = analysis.get('leadScore') or analysis.get('lead_score') or 0
    intent = (analysis.get('intent') or '').strip()
    try:
        score = int(score)
    except (TypeError, ValueError):
        score = 0
    return score > 0 and bool(intent)


def _extract_keywords(text, limit=5):
    words = re.findall(r'[a-zA-Z]{4,}', text.lower())
    stop = {
        'this', 'that', 'with', 'from', 'have', 'your', 'about', 'would', 'could',
        'team', 'hello', 'thanks', 'please', 'there', 'their', 'they', 'been',
    }
    filtered = [w for w in words if w not in stop]
    counts = Counter(filtered)
    return [word for word, _ in counts.most_common(limit)]


def _score_interest_level(score):
    if score >= 80:
        return 'High'
    if score >= 50:
        return 'Medium'
    return 'Low'


def _build_summary(name, company, intent, text):
    company_part = f' from {company}' if company else ''
    snippet = (text or '').strip().replace('\n', ' ')
    if len(snippet) > 120:
        snippet = snippet[:117] + '...'
    if snippet:
        return f'{name or "Contact"}{company_part}: {snippet}'
    return f'{name or "Inbound lead"}{company_part} classified as {intent}.'


def classify_inbound_text(*, name='', company='', subject='', snippet='', body='', notes='', partial=None):
    """
    Classify inbound lead/email content and return a full ai_analysis dict.
    Merges with partial analysis from n8n when present.
    """
    partial = partial or {}
    text = ' '.join(filter(None, [subject, snippet, body, notes])).strip()
    text_lower = text.lower()

    best = {
        'intent': 'General Question',
        'score': 55,
        'sentiment': 'Neutral / Curious',
        'action': 'Review inbound message and reply manually',
        'matches': 0,
    }

    for rule in INTENT_RULES:
        hits = sum(1 for kw in rule['keywords'] if kw in text_lower)
        if hits > best['matches']:
            best = {
                'intent': rule['intent'],
                'score': rule['score'],
                'sentiment': rule['sentiment'],
                'action': rule['action'],
                'matches': hits,
            }

    score = best['score']
    for word in POSITIVE_BOOST:
        if word in text_lower:
            score = min(score + 4, 98)
    for word in NEGATIVE_BOOST:
        if word in text_lower:
            score = max(score - 8, 12)

    if partial.get('leadScore') or partial.get('lead_score'):
        try:
            partial_score = int(partial.get('leadScore') or partial.get('lead_score'))
            if partial_score > score:
                score = partial_score
        except (TypeError, ValueError):
            pass

    intent = partial.get('intent') or best['intent']
    if partial.get('intent'):
        score = max(score, 60)

    confidence = partial.get('confidence') or 0
    try:
        confidence = int(confidence)
    except (TypeError, ValueError):
        confidence = 0
    if confidence <= 0:
        confidence = min(72 + best['matches'] * 6 + (8 if len(text) > 40 else 0), 97)

    keywords = partial.get('keywords')
    if not keywords:
        keywords = _extract_keywords(text)
        if company:
            keywords = list(dict.fromkeys([company.lower()] + keywords))[:5]

    summary = partial.get('summary') or _build_summary(name, company, intent, text)
    suggested = partial.get('suggestedAction') or partial.get('suggested_action') or best['action']
    sentiment = partial.get('sentiment') or best['sentiment']

    return {
        'summary': summary,
        'intent': intent,
        'leadScore': int(score),
        'confidence': int(confidence),
        'sentiment': sentiment,
        'keywords': keywords if isinstance(keywords, list) else [],
        'suggestedAction': suggested,
    }


def classify_with_openai(*, name, company, subject, snippet, body, notes):
    """Optional OpenAI classification when API key is configured."""
    api_key = getattr(settings, 'OPENAI_API_KEY', '')
    if not api_key:
        return None

    try:
        import json
        import requests

        prompt_text = '\n'.join(filter(None, [f'Name: {name}', f'Company: {company}', f'Subject: {subject}', snippet, body, notes]))
        response = requests.post(
            'https://api.openai.com/v1/chat/completions',
            headers={
                'Authorization': f'Bearer {api_key}',
                'Content-Type': 'application/json',
            },
            json={
                'model': getattr(settings, 'OPENAI_MODEL', 'gpt-4o-mini'),
                'messages': [
                    {
                        'role': 'system',
                        'content': (
                            'You classify sales inbound emails. Return ONLY valid JSON with keys: '
                            'summary, intent, leadScore (0-100), confidence (0-100), sentiment, '
                            'keywords (array), suggestedAction'
                        ),
                    },
                    {'role': 'user', 'content': prompt_text[:4000]},
                ],
                'temperature': 0.2,
            },
            timeout=20,
        )
        response.raise_for_status()
        content = response.json()['choices'][0]['message']['content']
        match = re.search(r'\{.*\}', content, re.DOTALL)
        if match:
            return json.loads(match.group())
    except Exception as exc:
        logger.warning('OpenAI classification failed, using rules: %s', exc)
    return None


def run_classification(*, name='', company='', subject='', snippet='', body='', notes='', partial=None):
    partial = partial or {}
    if is_analysis_complete(partial):
        enriched = classify_inbound_text(
            name=name, company=company, subject=subject,
            snippet=snippet, body=body, notes=notes, partial=partial,
        )
        for key in ('summary', 'keywords', 'suggestedAction', 'sentiment'):
            if not partial.get(key) and enriched.get(key):
                partial[key] = enriched[key]
        return partial

    openai_result = classify_with_openai(
        name=name, company=company, subject=subject,
        snippet=snippet, body=body, notes=notes,
    )
    if openai_result and is_analysis_complete(openai_result):
        return openai_result

    return classify_inbound_text(
        name=name, company=company, subject=subject,
        snippet=snippet, body=body, notes=notes, partial=partial,
    )
