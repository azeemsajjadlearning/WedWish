import React, { useRef, useState } from 'react';
import {
  QrCode,
  Copy,
  Download,
  Printer,
  Sparkles,
  ExternalLink,
  CheckCircle,
  Share2,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'sonner';

export const QrInvitationPage = () => {
  const { tenant } = useAuth();
  const [copied, setCopied] = useState(false);
  const printableRef = useRef(null);

  const publicUrl = `${window.location.origin}/w/${tenant?.slug}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    toast.success('Public wedding registry link copied to clipboard!');
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownloadQr = () => {
    const svg = document.getElementById('wedding-qr-code-svg');
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      canvas.width = img.width + 40;
      canvas.height = img.height + 40;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 20, 20);
      const pngFile = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.download = `wedwish-qr-${tenant?.slug}.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
      toast.success('QR Code downloaded as PNG!');
    };

    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-burgundy-900">
            QR Wedding Invitation Card
          </h1>
          <p className="text-sm text-neutral-600 mt-1">
            Print beautiful table cards or digital invitations with your personalized registry QR code.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleCopyLink}
            className="px-4 py-2 rounded-xl bg-white border border-champagne-300 text-sm font-semibold text-burgundy-900 hover:bg-champagne-50 transition-colors flex items-center gap-2 shadow-sm"
          >
            {copied ? <CheckCircle className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Link Copied' : 'Copy Link'}
          </button>
          <button
            onClick={handleDownloadQr}
            className="px-4 py-2 rounded-xl bg-white border border-champagne-300 text-sm font-semibold text-burgundy-900 hover:bg-champagne-50 transition-colors flex items-center gap-2 shadow-sm"
          >
            <Download className="w-4 h-4 text-burgundy-800" />
            Download QR
          </button>
          <button
            onClick={handlePrint}
            className="px-4 py-2 rounded-xl bg-burgundy-900 text-champagne-200 border border-champagne-400 text-sm font-semibold hover:bg-burgundy-950 transition-all flex items-center gap-2 shadow-sm"
          >
            <Printer className="w-4 h-4" />
            Print Invitation
          </button>
        </div>
      </div>

      {/* Printable Luxury Invitation Card Container */}
      <div className="flex justify-center">
        <div
          id="printable-invitation-card"
          ref={printableRef}
          className="w-full max-w-lg bg-ivory rounded-3xl p-8 sm:p-10 border-4 border-double border-champagne-400 shadow-2xl relative text-center overflow-hidden"
          style={{
            backgroundImage:
              'radial-gradient(#D4AF37 0.75px, transparent 0.75px), radial-gradient(#6E1B2E 0.75px, #FFFDF9 0.75px)',
            backgroundSize: '30px 30px',
            backgroundPosition: '0 0, 15px 15px',
          }}
        >
          {/* Inner Royal Frame */}
          <div className="border border-champagne-300 p-6 sm:p-8 rounded-2xl bg-white/95 backdrop-blur-sm shadow-sm space-y-6">
            {/* Top Motif */}
            <div className="flex items-center justify-center gap-2 text-champagne-600">
              <Sparkles className="w-4 h-4" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.25em]">
                Wedding Gift Registry
              </span>
              <Sparkles className="w-4 h-4" />
            </div>

            {/* Couple Names */}
            <div>
              <p className="text-xs uppercase tracking-widest text-neutral-500 font-sans">
                Together with their families
              </p>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-burgundy-900 mt-2 tracking-tight">
                {tenant?.brideName || 'Bride'} & {tenant?.groomName || 'Groom'}
              </h2>
              <p className="text-xs text-neutral-600 mt-2 italic font-serif">
                request the honor of your presence and blessings
              </p>
            </div>

            {/* Divider */}
            <div className="flex items-center justify-center gap-3">
              <div className="w-12 h-px bg-champagne-400" />
              <div className="w-2 h-2 rotate-45 bg-champagne-500" />
              <div className="w-12 h-px bg-champagne-400" />
            </div>

            {/* Date & Venue */}
            <div className="space-y-1 text-xs sm:text-sm text-neutral-800">
              <p className="font-semibold text-burgundy-900">
                {tenant?.weddingDate
                  ? new Date(tenant.weddingDate).toLocaleDateString('en-IN', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })
                  : 'Wedding Celebration'}
              </p>
              {tenant?.venueName && <p className="font-medium">{tenant.venueName}</p>}
              {tenant?.venueAddress && (
                <p className="text-[11px] text-neutral-500 max-w-xs mx-auto">
                  {tenant.venueAddress}
                </p>
              )}
            </div>

            {/* QR Code */}
            <div className="py-2 flex flex-col items-center">
              <div className="p-3.5 bg-white rounded-2xl border-2 border-champagne-400 shadow-md inline-block">
                <QRCodeSVG
                  id="wedding-qr-code-svg"
                  value={publicUrl}
                  size={160}
                  fgColor="#6E1B2E"
                  bgColor="#FFFFFF"
                  level="H"
                  includeMargin={false}
                />
              </div>
              <p className="text-[11px] text-neutral-500 mt-3 font-medium">
                Scan with your smartphone camera to view wishlist
              </p>
            </div>

            {/* Short Invitation Message */}
            <p className="text-xs text-neutral-600 max-w-sm mx-auto leading-relaxed italic font-serif">
              "Your presence and blessings are our greatest joy. Should you wish to honor us with a gift, please scan to explore our curated registry."
            </p>

            {/* Brand Watermark (Removable on Pro) */}
            <div className="pt-2 border-t border-champagne-200 text-[10px] text-neutral-400 flex items-center justify-center gap-1">
              <span>Registry Powered by</span>
              <strong className="text-burgundy-900 font-serif">WedWish</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
