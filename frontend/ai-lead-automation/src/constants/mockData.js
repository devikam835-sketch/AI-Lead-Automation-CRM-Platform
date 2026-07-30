export const INITIAL_EMAILS = [
  {
    id: "em-1",
    senderName: "Sarah Jenkins",
    senderEmail: "sarah.j@enterprise-tech.io",
    subject: "Inquiry about automated outreach scaling for Q3",
    snippet: "Hello team, I saw your product demonstration last week. We are looking to scale our lead generation workflow for Q3 and wanted to know...",
    body: `Hello team,

I saw your product demonstration last week. We are looking to scale our lead generation workflow for Q3 and wanted to know if your AI agent supports direct CRM sync with Salesforce and custom triggers for stale leads. 

We currently process about 15,000 inbound leads a month and need high accuracy in intent detection. Let me know when you are available for a brief sync.

Best regards,
Sarah Jenkins
VP of Sales Operations | Enterprise Tech`,
    receivedTime: "2026-06-26T14:45:00Z",
    status: "new", // 'new', 'replied', 'ignored', 'followed_up'
    priority: "high",
    isAiProcessed: true,
    aiAnalysis: {
      summary: "Client wants to scale their lead engagement for 15,000 inbound leads/month. Specifically asking about Salesforce integration and custom triggers.",
      intent: "Positive Inquiry", // Positive, Negative, Question, Not Interested
      leadScore: 92,
      sentiment: "Positive / Highly Interested",
      keywords: ["Salesforce", "CRM sync", "scale outreach", "15k leads/month"],
      confidence: 96,
      suggestedAction: "Send meeting invitation for Enterprise Demo",
      timeline: [
        { label: "Email received", time: "14:45" },
        { label: "AI processing completed", time: "14:46" },
        { label: "Intent classified: Positive (96% confidence)", time: "14:46" },
        { label: "CRM Lead created (Score: 92)", time: "14:46" },
        { label: "Suggested action: Auto-send meeting link", time: "14:46" }
      ]
    }
  },
  {
    id: "em-2",
    senderName: "David Miller",
    senderEmail: "david.miller@apexcorp.com",
    subject: "Quick question on pricing tiers for multi-seat licensing",
    snippet: "Hey, we are reviewing your Growth plan. We have a team of 45 agents. Do you offer bulk discounts or custom enterprise terms...",
    body: `Hey,

We are reviewing your Growth plan. We have a team of 45 agents. 

Do you offer bulk discounts or custom enterprise terms? Also, what is the reply-detection latency for custom SMTP setups?

Thanks,
David Miller
Director of Growth | Apex Corp`,
    receivedTime: "2026-06-26T12:30:00Z",
    status: "replied",
    priority: "high",
    isAiProcessed: true,
    aiAnalysis: {
      summary: "Inquiring about bulk discount pricing for a 45-agent team and response times for custom SMTP settings.",
      intent: "Question / Pricing",
      leadScore: 85,
      sentiment: "Neutral / Objective",
      keywords: ["45 agents", "pricing tiers", "SMTP latency", "bulk discounts"],
      confidence: 89,
      suggestedAction: "Provide multi-seat quote and SMTP latency datasheet",
      timeline: [
        { label: "Email received", time: "12:30" },
        { label: "AI intent flagged: Pricing Question", time: "12:31" },
        { label: "Drafted bulk discount brochure response", time: "12:32" },
        { label: "Auto-reply sent (Meeting scheduler included)", time: "12:32" }
      ]
    }
  },
  {
    id: "em-3",
    senderName: "Amanda Vance",
    senderEmail: "amanda.v@innovations-group.co",
    subject: "Partnership opportunities / Vendor onboarding",
    snippet: "Hi there, I am a manager at Innovations Group. We would like to add your AI automation product to our internal software stack...",
    body: `Hi there,

I am a manager at Innovations Group. We would like to add your AI automation product to our internal software stack. 

Could you send over your security compliance documents (SOC2 Type II) and standard vendor onboarding agreements? We'd love to get our procurement team started.

Thanks,
Amanda Vance
Procurement Lead | Innovations Group`,
    receivedTime: "2026-06-26T10:15:00Z",
    status: "new",
    priority: "medium",
    isAiProcessed: true,
    aiAnalysis: {
      summary: "Procurement manager requesting SOC2 Type II compliance files to onboard the AI platform as an approved corporate vendor.",
      intent: "Vendor Onboarding",
      leadScore: 78,
      sentiment: "Formal / Neutral",
      keywords: ["SOC2 Type II", "vendor onboarding", "procurement", "compliance"],
      confidence: 94,
      suggestedAction: "Send Security & SOC2 standard packages",
      timeline: [
        { label: "Email received", time: "10:15" },
        { label: "AI classified: Onboarding Request", time: "10:16" },
        { label: "Retrieved security assets", time: "10:16" }
      ]
    }
  },
  {
    id: "em-4",
    senderName: "Robert Chen",
    senderEmail: "robert.c@nexuscapital.vc",
    subject: "Re: Scheduling introduction call",
    snippet: "Thanks for the follow-up. I've booked a slot on your calendar for Monday, June 29th at 10:00 AM EST. Looking forward to...",
    body: `Thanks for the follow-up. 

I've booked a slot on your calendar for Monday, June 29th at 10:00 AM EST. Looking forward to discussing how your automation integrates with our portfolio companies.

Best,
Robert Chen
Nexus Capital`,
    receivedTime: "2026-06-25T17:10:00Z",
    status: "replied",
    priority: "high",
    isAiProcessed: true,
    aiAnalysis: {
      summary: "Client confirmed booking a slot on June 29th at 10:00 AM EST via the automated calendar scheduler link.",
      intent: "Meeting Booked",
      leadScore: 98,
      sentiment: "Positive / Collaborative",
      keywords: ["booked slot", "portfolio companies", "introductory call"],
      confidence: 98,
      suggestedAction: "Add to Calendar & Pause follow-up campaign",
      timeline: [
        { label: "Follow-up email sent", time: "June 25, 09:00" },
        { label: "Reply received", time: "June 25, 17:10" },
        { label: "AI classified: Meeting Confirmed", time: "June 25, 17:11" },
        { label: "Updated lead status to 'Meeting Scheduled'", time: "June 25, 17:11" },
        { label: "Suppressed secondary follow-up triggers", time: "June 25, 17:11" }
      ]
    }
  },
  {
    id: "em-5",
    senderName: "Elena Rostova",
    senderEmail: "elena.r@nordic-ventures.no",
    subject: "Unsubscribe from outreach campaigns",
    snippet: "Please remove me from your list. We do not have any budget for lead generation tools at the moment, nor do we plan...",
    body: `Please remove me from your list. 

We do not have any budget for lead generation tools at the moment, nor do we plan to change our CRM system in 2026. Do not send further emails.`,
    receivedTime: "2026-06-25T08:20:00Z",
    status: "ignored",
    priority: "low",
    isAiProcessed: true,
    aiAnalysis: {
      summary: "Recipient requested unsubscribe. No budget and not looking for tools.",
      intent: "Unsubscribe / Opt-Out",
      leadScore: 10,
      sentiment: "Negative / Rejecting",
      keywords: ["unsubscribe", "no budget", "remove list"],
      confidence: 99,
      suggestedAction: "Unsubscribe lead and flag CRM record as Do Not Contact",
      timeline: [
        { label: "Email received", time: "June 25, 08:20" },
        { label: "AI intent: Negative / Opt-Out", time: "June 25, 08:21" },
        { label: "Lead blacklisted in CRM", time: "June 25, 08:21" }
      ]
    }
  }
];

export const INITIAL_LEADS = [
  {
    id: "ld-1",
    name: "Sarah Jenkins",
    company: "Enterprise Tech",
    email: "sarah.j@enterprise-tech.io",
    phone: "+1 (555) 912-3847",
    leadScore: 92,
    interestLevel: "High", // 'High', 'Medium', 'Low', 'Opt-out'
    status: "Interested", // 'New Lead', 'Interested', 'Invitation Sent', 'Waiting', 'Follow-up', 'Meeting Scheduled', 'Closed'
    meetingStatus: "Suggested", // 'None', 'Suggested', 'Pending', 'Confirmed', 'Completed'
    followUpSent: 0,
    createdDate: "2026-06-26",
    updatedDate: "2026-06-26",
    notes: "Very interested in Salesforce synchronization. Processing 15k inbound leads a month. Key target for Enterprise Tier.",
    activities: [
      { id: "act-1", type: "email_recv", content: "Received inquiry email", date: "2026-06-26 14:45" },
      { id: "act-2", type: "ai_analysis", content: "AI qualification completed. Score: 92, Interest: High", date: "2026-06-26 14:46" },
      { id: "act-3", type: "status_change", content: "Lead created in 'Interested' pipeline", date: "2026-06-26 14:46" }
    ]
  },
  {
    id: "ld-2",
    name: "David Miller",
    company: "Apex Corp",
    email: "david.miller@apexcorp.com",
    phone: "+1 (555) 873-1209",
    leadScore: 85,
    interestLevel: "High",
    status: "Invitation Sent",
    meetingStatus: "Pending",
    followUpSent: 0,
    createdDate: "2026-06-26",
    updatedDate: "2026-06-26",
    notes: "Inquiring about custom pricing for 45 seats. Need to send bulk contract proposal and verify custom SMTP setup configuration.",
    activities: [
      { id: "act-4", type: "email_recv", content: "Received question on bulk seats", date: "2026-06-26 12:30" },
      { id: "act-5", type: "ai_analysis", content: "AI qualification completed. Score: 85, Interest: High", date: "2026-06-26 12:31" },
      { id: "act-6", type: "email_send", content: "Sent multi-seat quote and scheduler link", date: "2026-06-26 12:32" }
    ]
  },
  {
    id: "ld-3",
    name: "Amanda Vance",
    company: "Innovations Group",
    email: "amanda.v@innovations-group.co",
    phone: "+1 (555) 234-8970",
    leadScore: 78,
    interestLevel: "Medium",
    status: "New Lead",
    meetingStatus: "None",
    followUpSent: 0,
    createdDate: "2026-06-26",
    updatedDate: "2026-06-26",
    notes: "SOC2 Compliance check request. Awaiting official security pack distribution before moving forward in evaluation.",
    activities: [
      { id: "act-7", type: "email_recv", content: "Received vendor onboarding inquiry", date: "2026-06-26 10:15" },
      { id: "act-8", type: "ai_analysis", content: "AI evaluated lead. Score: 78, Interest: Medium", date: "2026-06-26 10:16" }
    ]
  },
  {
    id: "ld-4",
    name: "Robert Chen",
    company: "Nexus Capital",
    email: "robert.c@nexuscapital.vc",
    phone: "+1 (555) 304-4902",
    leadScore: 98,
    interestLevel: "High",
    status: "Meeting Scheduled",
    meetingStatus: "Confirmed",
    followUpSent: 1,
    createdDate: "2026-06-24",
    updatedDate: "2026-06-25",
    notes: "Investment portfolio rollout project. Confirmed meeting on June 29th at 10 AM EST.",
    activities: [
      { id: "act-9", type: "email_send", content: "Sent introductory cold outreach", date: "2026-06-24 09:00" },
      { id: "act-10", type: "email_send", content: "Sent follow-up template 1", date: "2026-06-25 09:00" },
      { id: "act-11", type: "email_recv", content: "Received booking confirmation", date: "2026-06-25 17:10" },
      { id: "act-12", type: "status_change", content: "Status shifted to 'Meeting Scheduled'. Cal link registered.", date: "2026-06-25 17:11" }
    ]
  },
  {
    id: "ld-5",
    name: "Elena Rostova",
    company: "Nordic Ventures",
    email: "elena.r@nordic-ventures.no",
    phone: "+47 22 83 90 00",
    leadScore: 10,
    interestLevel: "Low",
    status: "Closed",
    meetingStatus: "None",
    followUpSent: 0,
    createdDate: "2026-06-25",
    updatedDate: "2026-06-25",
    notes: "Opted-out. Requested no further communications.",
    activities: [
      { id: "act-13", type: "email_recv", content: "Opt-out / Unsubscribe received", date: "2026-06-25 08:20" },
      { id: "act-14", type: "status_change", content: "Status set to Closed. Lead marked Do Not Contact", date: "2026-06-25 08:21" }
    ]
  },
  {
    id: "ld-6",
    name: "Marcus Vance",
    company: "Stark Industries",
    email: "m.vance@stark.com",
    phone: "+1 (555) 789-2210",
    leadScore: 88,
    interestLevel: "High",
    status: "Waiting",
    meetingStatus: "Suggested",
    followUpSent: 1,
    createdDate: "2026-06-22",
    updatedDate: "2026-06-24",
    notes: "Awaiting approval from division head on pricing.",
    activities: [
      { id: "act-15", type: "email_send", content: "Sent introductory cold outreach", date: "2026-06-22 09:00" },
      { id: "act-16", type: "email_recv", content: "Received inquiry about AI capabilities", date: "2026-06-23 11:15" },
      { id: "act-17", type: "email_send", content: "Sent invitation scheduler", date: "2026-06-24 10:00" }
    ]
  },
  {
    id: "ld-7",
    name: "Hiroshi Tanaka",
    company: "Kyoto Technologies",
    email: "tanaka@kyototech.co.jp",
    phone: "+81 75 321 4321",
    leadScore: 65,
    interestLevel: "Medium",
    status: "Follow-up",
    meetingStatus: "None",
    followUpSent: 2,
    createdDate: "2026-06-20",
    updatedDate: "2026-06-25",
    notes: "Followed up twice. No replies yet. Scheduled third attempt for tomorrow.",
    activities: [
      { id: "act-18", type: "email_send", content: "Cold outreach sent", date: "2026-06-20 09:00" },
      { id: "act-19", type: "email_send", content: "Follow-up 1 sent", date: "2026-06-23 09:00" },
      { id: "act-20", type: "email_send", content: "Follow-up 2 sent", date: "2026-06-25 09:00" }
    ]
  }
];

export const INITIAL_MEETINGS = [
  {
    id: "mt-1",
    title: "AI Lead Platform Demo - Robert Chen",
    leadName: "Robert Chen",
    company: "Nexus Capital",
    email: "robert.c@nexuscapital.vc",
    date: "2026-06-29",
    time: "10:00 AM",
    duration: "30 mins",
    status: "Confirmed", // 'Confirmed', 'Pending', 'Cancelled', 'Completed'
    link: "https://zoom.us/j/8354921d962d",
    type: "Zoom"
  },
  {
    id: "mt-2",
    title: "Outreach Scaling Discovery Sync - Sarah Jenkins",
    leadName: "Sarah Jenkins",
    company: "Enterprise Tech",
    email: "sarah.j@enterprise-tech.io",
    date: "2026-06-30",
    time: "02:30 PM",
    duration: "45 mins",
    status: "Pending",
    link: "https://meet.google.com/abc-defg-hij",
    type: "Google Meet"
  },
  {
    id: "mt-3",
    title: "License Pricing Review - David Miller",
    leadName: "David Miller",
    company: "Apex Corp",
    email: "david.miller@apexcorp.com",
    date: "2026-07-02",
    time: "11:00 AM",
    duration: "30 mins",
    status: "Pending",
    link: "https://zoom.us/j/1234567890",
    type: "Zoom"
  }
];

export const INITIAL_TEMPLATES = [
  {
    id: "temp-1",
    name: "Meeting Invitation",
    subject: "Quick meeting: Scaling lead workflows at {{company}}",
    body: `Hi {{lead_name}},

Thanks for reaching out to us. I reviewed your query and noticed you are scaling your lead processes at {{company}}. 

I'd love to show you how our AI Platform handles response latency, qualifying filters, and automated CRM updates out of the box.

Could you pick a convenient slot on my calendar here?
{{calendar_link}}

Looking forward to our chat!

Best,
The AI Lead Automation Team`
  },
  {
    id: "temp-2",
    name: "Follow-up Email",
    subject: "Re: Scaling lead workflows at {{company}}",
    body: `Hi {{lead_name}},

Hope you are having a productive week. Just following up on my previous message about automating your inbound outreach. 

We recently helped a sales operations team similar to {{company}} scale their qualifiers to 10k leads/month with an accuracy rating of 94%.

If you're still interested, you can schedule a call here: {{calendar_link}}

Best,
The AI Lead Automation Team`
  },
  {
    id: "temp-3",
    name: "Reminder Email",
    subject: "Reminder: Demo Call slot for {{company}}",
    body: `Hi {{lead_name}},

Just checking if you had a chance to look at the scheduling link? We have a few slots open this week for the technical demonstration.

Calendar Scheduler Link: {{calendar_link}}

Let me know if you have any questions!

Best,
The AI Lead Automation Team`
  },
  {
    id: "temp-4",
    name: "Thank You / Onboarding",
    subject: "Welcome to AI Lead Automation!",
    body: `Hi {{lead_name}},

It was great connecting with you today. Your account setup is now ready. 

You can access your personalized dashboard at the link below. We have pre-configured the SMTP routing according to your specifications.

Getting Started Guide: {{onboarding_link}}

Let us know if you need anything else.

Best,
The AI Lead Automation Team`
  }
];

export const PIPELINE_STAGES = [
  "Initial Outreach",
  "Customer Reply",
  "Meeting Request",
  "Meeting Booked",
  "Pricing Request",
  "Proposal Discussion",
  "Negotiation",
  "Closed Won",
  "Closed Lost",
];

export const ANALYTICS_DAILY = [
  { day: "Mon", received: 24, qualified: 18, meetings: 4, replies: 12 },
  { day: "Tue", received: 35, qualified: 26, meetings: 6, replies: 20 },
  { day: "Wed", received: 48, qualified: 35, meetings: 8, replies: 31 },
  { day: "Thu", received: 42, qualified: 30, meetings: 5, replies: 22 },
  { day: "Fri", received: 50, qualified: 42, meetings: 10, replies: 34 },
  { day: "Sat", received: 15, qualified: 8, meetings: 2, replies: 5 },
  { day: "Sun", received: 12, qualified: 6, meetings: 1, replies: 4 }
];

export const ANALYTICS_WEEKLY = [
  { week: "Week 1", received: 120, qualified: 85, meetings: 18, replies: 65 },
  { week: "Week 2", received: 145, qualified: 110, meetings: 24, replies: 82 },
  { week: "Week 3", received: 190, qualified: 140, meetings: 32, replies: 115 },
  { week: "Week 4", received: 226, qualified: 172, meetings: 41, replies: 139 }
];

export const INTENT_BREAKDOWN = [
  { name: "Positive Inquiry", value: 45, color: "#22C55E" },
  { name: "General Question", value: 30, color: "#38BDF8" },
  { name: "Vendor Onboarding", value: 15, color: "#F59E0B" },
  { name: "Not Interested", value: 10, color: "#EF4444" }
];

export const AUTOMATION_SIMULATION_STEPS = [
  { id: "step-1", label: "Incoming Email", desc: "Monitors incoming mailboxes via Webhooks", status: "completed" },
  { id: "step-2", label: "AI Analysis", desc: "Analyzes intent, sentiment & lead score", status: "completed" },
  { id: "step-3", label: "Detect Interest", desc: "Checks interest level of lead", status: "completed" },
  { id: "step-4", label: "Lead Qualification", desc: "Qualifies leads scoring above threshold (>70)", status: "completed" },
  { id: "step-5", label: "Save Lead", desc: "Syncs qualified lead details to pipeline", status: "completed" },
  { id: "step-6", label: "Meeting Invitation", desc: "Auto-drafts and sends scheduling link", status: "running" },
  { id: "step-7", label: "Wait", desc: "Awaits response or meeting booking", status: "waiting" },
  { id: "step-8", label: "Reply Detection", desc: "Monitors client replies or calendars", status: "waiting" },
  { id: "step-9", label: "CRM Update / Follow-up", desc: "Updates CRM to Scheduled or schedules follow-up email", status: "waiting" }
];
