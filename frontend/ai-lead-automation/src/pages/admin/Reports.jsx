import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  FileSpreadsheet, 
  FileText, 
  Download, 
  Loader2, 
  CheckCircle2, 
  Clock,
  Sparkles,
  BarChart
} from 'lucide-react';
import toast from 'react-hot-toast';

const Reports = () => {
  const [downloadingReportId, setDownloadingReportId] = useState(null);

  const reportsList = [
    {
      id: "rep-1",
      title: "Outreach Performance Audit",
      desc: "Comprehensive metrics listing inbound email rates, AI classification accuracy, response latency times, and meeting conversion KPIs.",
      fileType: "PDF Document",
      size: "2.4 MB",
      icon: FileText,
      color: "text-red-500 bg-red-500/10"
    },
    {
      id: "rep-2",
      title: "Qualified CRM Lead Directory",
      desc: "Full record export of qualified leads. Includes lead names, companies, contact emails, phone numbers, interest ratings, and activity scores.",
      fileType: "Excel Sheet (XLSX)",
      size: "820 KB",
      icon: FileSpreadsheet,
      color: "text-emerald-500 bg-emerald-500/10"
    },
    {
      id: "rep-3",
      title: "Meeting Bookings Ledger",
      desc: "Overview of scheduled discovery demos and Zoom consultations. Tracks meeting dates, times, durations, links, and prospect ownership details.",
      fileType: "Excel Sheet (XLSX)",
      size: "410 KB",
      icon: FileSpreadsheet,
      color: "text-emerald-500 bg-emerald-500/10"
    },
    {
      id: "rep-4",
      title: "n8n Automation Flow Diagnostic",
      desc: "Technical health log outlining webhook trigger operations, email processing status checks, error exceptions, and latency performance charts.",
      fileType: "PDF Document",
      size: "1.8 MB",
      icon: FileText,
      color: "text-red-500 bg-red-500/10"
    }
  ];

  const handleDownload = (id, title) => {
    if (downloadingReportId) return;
    
    setDownloadingReportId(id);
    toast.loading(`Assembling report data for '${title}'...`, { id: "report-load" });

    setTimeout(() => {
      setDownloadingReportId(null);
      toast.success(`Download successful: '${title}' loaded.`, { id: "report-load" });
      
      // Simulate file download trigger
      const link = document.createElement("a");
      link.href = "#";
      link.setAttribute("download", `${title.toLowerCase().replace(/\s+/g, '_')}_2026.pdf`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }, 2000);
  };

  return (
    <div className="space-y-6">
      {/* Reports Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">System Reports Hub</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Download analytical documents containing outreach pipeline performance and database dumps.</p>
      </div>

      {/* Reports grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reportsList.map((report) => {
          const Icon = report.icon;
          const isCurrent = downloadingReportId === report.id;
          
          return (
            <div 
              key={report.id} 
              className="glassmorphism-card rounded-3xl p-6 border border-slate-200 dark:border-slate-800/80 text-left flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className={`p-2 rounded-xl ${report.color}`}>
                    <Icon size={18} />
                  </div>
                  <span className="text-[10px] bg-slate-100 dark:bg-slate-800/80 px-2.5 py-1 rounded-xl text-slate-400 font-semibold uppercase tracking-wider">
                    {report.fileType}
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-slate-850 dark:text-white">{report.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{report.desc}</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-850/80">
                <span className="text-[10px] text-slate-400 font-semibold">File size: {report.size}</span>
                
                <button
                  onClick={() => handleDownload(report.id, report.title)}
                  disabled={downloadingReportId !== null}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-100 text-white dark:text-slate-900 text-xs font-bold rounded-xl shadow-sm transition-all disabled:opacity-50"
                >
                  {isCurrent ? (
                    <>
                      <Loader2 size={12} className="animate-spin" />
                      <span>Assembling...</span>
                    </>
                  ) : (
                    <>
                      <Download size={12} />
                      <span>Download</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Reports;
