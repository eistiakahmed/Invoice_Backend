import Handlebars from 'handlebars';

// Register Handlebars Helpers
Handlebars.registerHelper('formatCurrency', (value: any, currency = 'BDT') => {
  const num = Number(value || 0);
  const formatted = num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (!currency || currency === 'BDT' || currency === 'TK' || currency === 'Tk' || currency === 'Tk.') {
    return `৳${formatted}`;
  }
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(num);
  } catch {
    return `৳${formatted}`;
  }
});

Handlebars.registerHelper('formatDate', (date: any) => {
  if (!date) return 'N/A';
  const d = new Date(date);
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
});

Handlebars.registerHelper('eq', (a: any, b: any) => a === b);
Handlebars.registerHelper('ne', (a: any, b: any) => a !== b);
Handlebars.registerHelper('gt', (a: any, b: any) => Number(a || 0) > Number(b || 0));
Handlebars.registerHelper('and', (a: any, b: any) => Boolean(a) && Boolean(b));
Handlebars.registerHelper('or', (a: any, b: any) => Boolean(a) || Boolean(b));

Handlebars.registerHelper('maskAccount', (accNo: any) => {
  const val = accNo || '1102938475001';
  const str = String(val).replace(/\s+/g, '');
  if (str.length <= 5) return str;
  const visible = str.slice(-5);
  const maskedLength = str.length - 5;
  return '*'.repeat(maskedLength) + visible;
});

Handlebars.registerHelper('plusOne', (value: any) => Number(value || 0) + 1);

Handlebars.registerHelper('nowDateTime', () => {
  const d = new Date();
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
});

const BASE_HTML_TEMPLATE = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Commercial Invoice - NBR Compliant</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,600;0,700;1,600&display=swap');
    
    @page { size: A4 portrait; margin: 10mm 12mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { height: 100%; margin: 0; padding: 0; }
    body { font-family: 'Inter', sans-serif; color: #1E293B; background: #FFFFFF; padding: 0; font-size: 11.5px; line-height: 1.5; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .invoice-container { max-width: 800px; width: 100%; min-height: 100vh; margin: 0 auto; display: flex; flex-direction: column; justify-content: space-between; box-sizing: border-box; }
    .invoice-body-content { flex: 1 0 auto; }
    .invoice-footer-stuck { margin-top: auto; flex-shrink: 0; }
    .classic-items-table tr { page-break-inside: avoid; }
    .bottom-grid, .footer-validation { page-break-inside: avoid; }
    .brand-logo { max-height: 55px; max-width: 220px; object-fit: contain; margin-bottom: 6px; display: block; }
    img { max-width: 100%; }
    
    /* Shared status pill */
    .status-pill { display: inline-block; padding: 4px 14px; border-radius: 6px; font-size: 11px; font-weight: 900; text-transform: uppercase; margin-top: 8px; letter-spacing: 0.5px; }
    .status-UNPAID { background: #FEF2F2; color: #DC2626; border: 1.5px solid #FCA5A5; }
    .status-PAID { background: #ECFDF5; color: #047857; border: 1.5px solid #10B981; }
    .status-PARTIALLY_PAID { background: #FFFBEB; color: #D97706; border: 1.5px solid #F59E0B; }
    .status-OVERDUE { background: #FFF1F2; color: #BE123C; border: 1.5px solid #F43F5E; }
    
    .tax-tag { display: inline-block; background: #E2E8F0; color: #334155; font-size: 9px; font-weight: 600; padding: 1px 6px; border-radius: 3px; margin-top: 2px; margin-right: 4px; }
    .text-right { text-align: right; }
    .text-center { text-align: center; }

    /* Shared validation boxes */
    .validation-box { display: flex; gap: 20px; align-items: flex-end; }
    .seal-container, .sig-container { text-align: center; }
    .validation-img { max-height: 50px; max-width: 100px; object-fit: contain; margin-bottom: 4px; }
    .signature-line { border-top: 1px dashed #94A3B8; width: 120px; margin: 0 auto 4px auto; }
    .val-label { font-size: 9px; font-weight: 700; color: #64748B; text-transform: uppercase; }

    /* Shared Payment details */
    .payment-instructions { background: #F1F5F9; border: 1px dashed #CBD5E1; border-radius: 8px; padding: 12px; }
    .payment-instructions h5 { font-size: 10px; font-weight: 800; color: #0F172A; text-transform: uppercase; margin-bottom: 6px; border-bottom: 1px solid #CBD5E1; padding-bottom: 4px; letter-spacing: 0.5px; }
    .bank-detail-row { display: flex; justify-content: space-between; font-size: 10px; padding: 3px 0; color: #0F172A; }
    .bank-detail-row span { color: #334155; font-weight: 600; }
    .mfs-pill { background: #FEE2E2; color: #991B1B; font-weight: 700; padding: 2px 8px; border-radius: 4px; font-size: 9px; display: inline-block; margin-right: 4px; }

    .bottom-grid { display: grid; grid-template-columns: 1.1fr 1fr; gap: 24px; margin-top: 20px; margin-bottom: 25px; align-items: start; }
    .summary-box { background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px; padding: 12px 16px; }
    .summary-row { display: flex; justify-content: space-between; align-items: center; width: 100%; padding: 4px 0; font-size: 11px; color: #334155; font-weight: 500; }
    .summary-row.due-amount { font-size: 12.5px; font-weight: 800; color: #DC2626; padding-top: 5px; }
    .footer-validation { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 20px; padding-top: 15px; border-top: 1px solid #E2E8F0; }

    /* ── 1. CLASSIC THEME CSS ── */
    .classic-header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2.5px solid {{template.primaryColor}}; padding-bottom: 18px; margin-bottom: 22px; }
    .classic-title { font-size: 20px; font-weight: 800; color: {{template.primaryColor}}; letter-spacing: -0.5px; }
    .classic-meta { color: #475569; font-size: 11px; margin-top: 3px; }
    .invoice-title-block { text-align: right; }
    .invoice-badge { font-size: 26px; font-weight: 900; color: {{template.primaryColor}}; text-transform: uppercase; letter-spacing: 1px; line-height: 1; }
    .invoice-number { font-size: 11px; font-weight: 700; color: #475569; margin-top: 2px; }
    .classic-dates-bar { display: flex; justify-content: space-between; background: #FEF2F2; border-left: 4px solid {{template.primaryColor}}; padding: 10px 16px; border-radius: 0 6px 6px 0; margin-bottom: 22px; font-size: 11px; }
    .dates-label { display: block; font-size: 9px; font-weight: 800; color: #475569; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 2px; }
    .dates-val { font-size: 11px; font-weight: 800; color: #0F172A; }
    .classic-identity-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; background: #F1F5F9; border: 1px solid #CBD5E1; border-radius: 8px; padding: 14px 18px; margin-bottom: 22px; }
    .identity-box h4 { font-size: 9.5px; font-weight: 800; color: #475569; text-transform: uppercase; margin-bottom: 4px; letter-spacing: 0.5px; }
    .identity-box p { color: #334155; font-size: 11px; margin-bottom: 2px; font-weight: 500; }
    .classic-items-table { width: 100%; border-collapse: collapse; margin-bottom: 22px; }
    .classic-items-table th { background: {{template.primaryColor}}; color: #FFFFFF; text-align: left; padding: 9px 10px; font-size: 10px; font-weight: 700; text-transform: uppercase; }
    .classic-items-table td { padding: 10px; border-bottom: 1px solid #E2E8F0; color: #0F172A; font-weight: 500; }
    .classic-items-table tr:nth-child(even) { background-color: #F8FAFC; }
    .classic-grand-total { border-top: 2px solid {{template.primaryColor}}; border-bottom: 2px solid {{template.primaryColor}}; padding: 8px 0; font-size: 14px; font-weight: 800; color: {{template.primaryColor}}; margin-top: 6px; }

    /* ── 2. MODERN THEME CSS ── */
    .modern-header { background: linear-gradient(135deg, {{template.primaryColor}}, {{template.primaryColor}}cc); padding: 25px 30px; color: #FFFFFF; border-radius: 8px 8px 0 0; }
    .modern-header h2 { color: #FFFFFF; font-size: 20px; font-weight: 800; margin: 0; }
    .modern-header p { color: rgba(255,255,255,0.85); font-size: 11px; margin-top: 3px; }
    .modern-pills { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; padding: 16px 30px; border-bottom: 1px solid #E2E8F0; }
    .modern-pill { background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 8px 12px; }
    .modern-pill-label { font-size: 9px; font-weight: 800; color: #94A3B8; text-transform: uppercase; letter-spacing: 0.5px; }
    .modern-pill-val { font-size: 11.5px; font-weight: 700; color: #0F172A; margin-top: 2px; }
    .modern-total-pill { display: flex; justify-content: space-between; align-items: center; padding: 12px 18px; background: {{template.primaryColor}}10; border: 1.5px solid {{template.primaryColor}}30; border-radius: 10px; margin: 10px 0 20px; }
    .modern-total-val { font-size: 20px; font-weight: 900; color: {{template.primaryColor}}; }

    /* ── 3. MINIMAL THEME CSS ── */
    .minimal-container { padding: 10px 10px; }
    .minimal-header { display: flex; justify-content: space-between; align-items: flex-end; padding-bottom: 16px; border-bottom: 1px solid #E2E8F0; margin-bottom: 18px; }
    .minimal-header h2 { font-size: 16px; font-weight: 800; color: #0F172A; }
    .minimal-header p { font-size: 10.5px; color: #94A3B8; }
    .minimal-meta { display: flex; justify-content: space-between; padding-bottom: 16px; border-bottom: 1px solid #F1F5F9; margin-bottom: 18px; }
    .minimal-grand-total { border-top: 2px solid {{template.primaryColor}}; padding-top: 14px; font-size: 15px; font-weight: 800; color: {{template.primaryColor}}; display: flex; justify-content: space-between; }

    /* ── 4. ELEGANT THEME CSS ── */
    .elegant-top-bar { height: 5px; background: linear-gradient(90deg, {{template.primaryColor}}, {{template.primaryColor}}80); }
    .elegant-header { text-align: center; padding: 25px 30px 18px; border-bottom: 1px solid {{template.primaryColor}}30; }
    .elegant-header h2 { font-family: 'Playfair Display', 'Georgia', serif; font-size: 22px; font-weight: 800; color: {{template.primaryColor}}; text-transform: uppercase; letter-spacing: 1px; }
    .elegant-title { text-align: center; margin: 15px 0; font-size: 10px; text-transform: uppercase; letter-spacing: 2px; color: #475569; font-weight: 600; }
    .elegant-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; padding: 12px 16px; background: #FAFAF9; border: 1px solid {{template.primaryColor}}20; border-radius: 4px; margin-bottom: 20px; }
    .elegant-table { width: 100%; border-collapse: collapse; }
    .elegant-table th { font-family: 'Playfair Display', 'Georgia', serif; font-style: italic; color: {{template.primaryColor}}; border-bottom: 2px solid {{template.primaryColor}}; background: transparent; padding: 8px 6px; text-align: left; }
    .elegant-table td { padding: 9px 6px; border-bottom: 1px solid #F1F5F9; }

    /* ── 5. SIDEBAR THEME CSS ── */
    .sidebar-layout { display: flex; min-height: 520px; border-radius: 8px; overflow: hidden; border: 1px solid #E2E8F0; }
    .sidebar-left { width: 210px; background-color: #0F172A; color: #F8FAFC; padding: 25px 20px; display: flex; flex-direction: column; justify-content: space-between; border-right: 4px solid {{template.primaryColor}}; shrink-0; }
    .sidebar-left h3 { color: #FFFFFF; font-size: 15px; font-weight: 900; margin-bottom: 16px; line-height: 1.2; }
    .sidebar-left-label { font-size: 8.5px; color: #94A3B8; text-transform: uppercase; letter-spacing: 0.5px; margin-top: 12px; margin-bottom: 2px; }
    .sidebar-left-val { font-size: 10px; color: #CBD5E1; line-height: 1.4; }
    .sidebar-right { flex: 1; background: #FFFFFF; padding: 22px 24px; display: flex; flex-direction: column; justify-content: space-between; }
    .sidebar-right-header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid #E2E8F0; padding-bottom: 12px; margin-bottom: 16px; }
    .sidebar-right-title { font-size: 22px; font-weight: 900; color: {{template.primaryColor}}; text-transform: uppercase; margin: 0; }
    .sidebar-table { width: 100%; border-collapse: collapse; }
    .sidebar-table th { border-bottom: 2px solid {{template.primaryColor}}; padding: 6px 4px; font-size: 9px; font-weight: 700; color: #475569; text-transform: uppercase; text-align: left; }
    .sidebar-table td { padding: 8px 4px; border-bottom: 1px solid #F1F5F9; font-size: 10.5px; }
    .sidebar-grand-total { display: flex; justify-content: space-between; padding: 8px 10px; marginTop: 8px; background-color: {{template.primaryColor}}; border-radius: 6px; color: #FFFFFF; font-weight: 700; }

  </style>
</head>
<body>
  <div class="invoice-container">
    <div class="invoice-body-content">


    {{#if (eq template.theme "modern")}}
      <!-- =======================================
           MODERN THEME LAYOUT
           ======================================= -->
      <div class="modern-header">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div>
            {{#if template.showLogo}}
              {{#if business.logoUrl}}
                <img src="{{business.logoUrl}}" style="max-height: 50px; margin-bottom: 6px;" alt="Logo" /><br/>
              {{/if}}
            {{/if}}
            <h2>{{business.companyName}}</h2>
            <p>{{business.email}} · {{business.phone}}</p>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 10px; text-transform: uppercase; font-weight: 800; color: rgba(255,255,255,0.7);">Invoice</div>
            <div style="font-size: 18px; font-weight: 900;">{{invoice.invoiceNumber}}</div>
          </div>
        </div>
      </div>

      <div class="modern-pills">
        <div class="modern-pill">
          <span class="modern-pill-label">Billed To</span>
          <div class="modern-pill-val">{{client.name}}</div>
          <div style="font-size: 9.5px; color: #64748B;">{{client.company}}</div>
        </div>
        <div class="modern-pill">
          <span class="modern-pill-label">Issue Date</span>
          <div class="modern-pill-val">{{formatDate invoice.issueDate}}</div>
        </div>
        <div class="modern-pill">
          <span class="modern-pill-label">Due Date</span>
          <div class="modern-pill-val" style="color: #DC2626;">{{formatDate invoice.dueDate}}</div>
        </div>
      </div>

      <div style="padding: 20px 30px;">
        <table class="classic-items-table" style="margin-bottom: 15px;">
          <thead>
            <tr style="border-bottom: 2px solid #E2E8F0;">
              <th style="background: transparent; color: #94A3B8;">Description</th>
              <th class="text-center" style="background: transparent; color: #94A3B8;">QTY</th>
              <th class="text-right" style="background: transparent; color: #94A3B8;">Unit Price</th>
              <th class="text-right" style="background: transparent; color: #94A3B8;">Line Total</th>
            </tr>
          </thead>
          <tbody>
            {{#each invoice.items}}
              <tr>
                <td><strong>{{this.description}}</strong></td>
                <td class="text-center">{{this.quantity}}</td>
                <td class="text-right">{{formatCurrency this.unitPrice ../invoice.currency}}</td>
                <td class="text-right" style="font-weight: 700;">{{formatCurrency this.total ../invoice.currency}}</td>
              </tr>
            {{/each}}
          </tbody>
        </table>

        <div class="modern-total-pill">
          <div>
            <div style="font-size: 9px; font-weight: 800; color: #94A3B8; text-transform: uppercase;">Total Amount Due</div>
            <div style="font-size: 9.5px; color: #64748B; margin-top: 2px;">Due {{formatDate invoice.dueDate}}</div>
          </div>
          <div class="modern-total-val">{{formatCurrency invoice.grandTotal invoice.currency}}</div>
        </div>
      </div>

    {{else if (eq template.theme "minimal")}}
      <!-- =======================================
           MINIMAL LAYOUT
           ======================================= -->
      <div class="minimal-container">
        <div class="minimal-header">
          <div>
            <h2>{{business.companyName}}</h2>
            <p>{{business.email}}</p>
          </div>
          <div style="text-align: right;">
            <p style="text-transform: uppercase; font-weight: 800; font-size: 10px;">Invoice</p>
            <div style="font-family: monospace; font-size: 13px; font-weight: 700; color: #334155;"># {{invoice.invoiceNumber}}</div>
          </div>
        </div>

        <div class="minimal-meta">
          <div>
            <span style="font-size: 9px; color: #94A3B8; text-transform: uppercase;">Bill To</span>
            <div style="font-weight: 700; color: #0F172A; font-size: 12px; margin-top: 2px;">{{client.name}}</div>
            <p style="color: #64748B; font-size: 10.5px;">{{client.city}}, {{client.country}}</p>
          </div>
          <div style="text-align: right;">
            <span style="font-size: 9px; color: #94A3B8; text-transform: uppercase;">Dates</span>
            <div style="color: #475569; font-size: 10.5px; margin-top: 2px;">Issued: {{formatDate invoice.issueDate}}</div>
            <div style="color: #EF4444; font-size: 10.5px;">Due: {{formatDate invoice.dueDate}}</div>
          </div>
        </div>

        <table style="width: 100%; border-collapse: collapse; margin-top: 15px; margin-bottom: 20px;">
          <tbody>
            {{#each invoice.items}}
              <tr style="border-bottom: 1px solid #F1F5F9;">
                <td style="padding: 10px 0;">
                  <div style="font-weight: 600; color: #1E293B;">{{this.description}}</div>
                  <div style="font-size: 9.5px; color: #94A3B8; margin-top: 2px;">Qty {{this.quantity}} · {{formatCurrency this.unitPrice ../invoice.currency}} each</div>
                </td>
                <td class="text-right" style="font-family: monospace; font-weight: 700; font-size: 12px; color: #0F172A;">
                  {{formatCurrency this.total ../invoice.currency}}
                </td>
              </tr>
            {{/each}}
          </tbody>
        </table>

        <div class="minimal-grand-total">
          <span>Total Due</span>
          <span style="font-family: monospace; font-size: 16px; font-weight: 900;">{{formatCurrency invoice.grandTotal invoice.currency}}</span>
        </div>
      </div>

    {{else if (eq template.theme "elegant")}}
      <!-- =======================================
           ELEGANT LAYOUT
           ======================================= -->
      <div class="elegant-top-bar"></div>
      <div class="elegant-header">
        <h2>{{business.companyName}}</h2>
        <p>{{business.address}}, {{business.city}} · Phone: {{business.phone}}</p>
      </div>

      <div class="elegant-title">✦ Invoice ✦</div>

      <div class="elegant-grid">
        <div>
          <span style="font-size: 9px; color: #94A3B8; text-transform: uppercase;">Issued To</span>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-weight: 700; font-size: 13px; color: #0F172A; margin-top: 3px;">{{client.name}}</div>
          <div style="font-size: 10.5px; color: #64748B; font-style: italic;">{{client.company}}</div>
        </div>
        <div style="text-align: right;">
          <span style="font-size: 9px; color: #94A3B8; text-transform: uppercase;">Reference</span>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-weight: 700; font-size: 13px; color: {{template.primaryColor}}; margin-top: 3px;">#{{invoice.invoiceNumber}}</div>
          <div style="font-size: 10.5px; color: #64748B; font-style: italic;">Issued {{formatDate invoice.issueDate}}</div>
        </div>
      </div>

      <table class="elegant-table" style="margin-bottom: 20px;">
        <thead>
          <tr>
            <th>Particulars</th>
            <th class="text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {{#each invoice.items}}
            <tr>
              <td><span style="font-family: 'Playfair Display', Georgia, serif; font-size: 12px; font-weight: 600;">{{this.description}}</span></td>
              <td class="text-right" style="font-weight: 600;">{{formatCurrency this.total ../invoice.currency}}</td>
            </tr>
          {{/each}}
        </tbody>
      </table>

      <div style="border-top: 2px solid {{template.primaryColor}}; padding-top: 10px; display: flex; justify-content: flex-end; margin-bottom: 20px;">
        <div style="width: 200px;">
          <div style="display: flex; justify-content: space-between; font-size: 14px; font-family: 'Playfair Display', Georgia, serif; font-weight: 700; color: {{template.primaryColor}};">
            <span>Total Payable</span>
            <span>{{formatCurrency invoice.grandTotal invoice.currency}}</span>
          </div>
        </div>
      </div>

    {{else if (eq template.theme "sidebar")}}
      <!-- =======================================
           SIDEBAR LAYOUT
           ======================================= -->
      <div class="sidebar-layout">
        <!-- Left dark sidebar -->
        <div class="sidebar-left">
          <div>
            <h3>{{business.companyName}}</h3>
            
            <span class="sidebar-left-label">Address</span>
            <div class="sidebar-left-val">
              {{business.address}}<br/>
              {{business.city}}, {{business.country}}
            </div>

            <span class="sidebar-left-label">Contact</span>
            <div class="sidebar-left-val">
              Phone: {{business.phone}}<br/>
              Email: {{business.email}}
            </div>

            {{#if business.bin}}
              <span class="sidebar-left-label">BIN</span>
              <div class="sidebar-left-val">{{business.bin}}</div>
            {{/if}}
          </div>
          
          <div style="font-size: 8.5px; color: #64748B; padding-top: 10px; border-top: 1px solid #1E293B;">
            Thank you for choosing {{business.companyName}}.
          </div>
        </div>

        <!-- Right content area -->
        <div class="sidebar-right">
          <div>
            <div class="sidebar-right-header">
              <div>
                <h2 class="sidebar-right-title">Invoice</h2>
                <span style="font-size: 11px; font-weight: 700; color: #475569;"># {{invoice.invoiceNumber}}</span>
              </div>
              <div style="text-align: right; font-size: 10px; color: #64748B;">
                <div><strong>Issue Date:</strong> {{formatDate invoice.issueDate}}</div>
                <div style="margin-top: 2px;"><strong>Due Date:</strong> <span style="color: #EF4444; font-weight: 600;">{{formatDate invoice.dueDate}}</span></div>
              </div>
            </div>

            <div style="margin-bottom: 18px;">
              <span style="font-size: 8.5px; font-weight: 700; color: #94A3B8; text-transform: uppercase; letter-spacing: 0.8px;">Billed To</span>
              <div style="font-size: 13px; font-weight: 800; color: #0F172A; margin-top: 2px;">{{client.name}}</div>
              <div style="font-size: 10px; color: #64748B;">{{client.company}}</div>
              <div style="font-size: 10px; color: #64748B;">{{client.address}}, {{client.city}}</div>
            </div>

            <table class="sidebar-table">
              <thead>
                <tr>
                  <th>Description</th>
                  <th class="text-center" style="width: 40px;">Qty</th>
                  <th class="text-right" style="width: 80px;">Total</th>
                </tr>
              </thead>
              <tbody>
                {{#each invoice.items}}
                  <tr>
                    <td><strong>{{this.description}}</strong></td>
                    <td class="text-center">{{this.quantity}}</td>
                    <td class="text-right" style="font-weight: 700;">{{formatCurrency this.total ../invoice.currency}}</td>
                  </tr>
                {{/each}}
              </tbody>
            </table>
          </div>

          <div style="border-top: 1px solid #E2E8F0; padding-top: 12px; display: flex; justify-content: flex-end; margin-top: 16px;">
            <div style="width: 180px;">
              <div class="sidebar-grand-total">
                <span>Grand Total</span>
                <span>{{formatCurrency invoice.grandTotal invoice.currency}}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

    {{else if (eq template.theme "ecommerce")}}
      <!-- =======================================
           E-COMMERCE THEME LAYOUT (FREEPIK STYLE)
           ======================================= -->
      <div style="background-color: #ffffff; border-radius: 8px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 12px rgba(0,0,0,0.05); margin-bottom: 20px;">
        <!-- Diagonal Header Banner -->
        <div style="position: relative; height: 80px; background-color: #f8fafc; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0;">
          <!-- Left Dark Navy Banner with Diagonal cut -->
          <div style="
            position: absolute;
            left: 0;
            top: 0;
            width: 58%;
            height: 80px;
            background-color: #1e2d42;
            clip-path: polygon(0 0, 100% 0, 85% 100%, 0 100%);
            display: flex;
            align-items: center;
            padding-left: 24px;
            z-index: 2;
          ">
            <div style="display: flex; align-items: center; gap: 10px;">
              <div style="width: 32px; height: 32px; border-radius: 6px; background-color: {{template.primaryColor}}; display: flex; align-items: center; justify-content: center; color: #ffffff; font-weight: 900; font-size: 16px;">
                N
              </div>
              <div>
                <div style="font-size: 15px; font-weight: 900; color: #ffffff; letter-spacing: 0.5px; line-height: 1.1;">{{business.companyName}}</div>
                <div style="font-size: 8.5px; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px; margin-top: 2px;">Business Solutions</div>
              </div>
            </div>
          </div>

          <!-- Light Green Diagonal Accent strip -->
          <div style="
            position: absolute;
            left: 50.5%;
            top: 0;
            width: 45px;
            height: 80px;
            background-color: {{template.primaryColor}};
            clip-path: polygon(20px 0, 100% 0, 60% 100%, 0 100%);
            z-index: 1;
          "></div>

          <!-- Right Side: Title & Invoice Details -->
          <div style="margin-left: auto; padding-right: 24px; text-align: right; z-index: 3;">
            <h1 style="font-size: 24px; font-weight: 900; color: {{template.primaryColor}}; text-transform: uppercase; letter-spacing: 1px; margin: 0; line-height: 1;">Invoice</h1>
            <div style="font-size: 9.5px; color: #475569; margin-top: 5px; line-height: 1.4;">
              <strong>Invoice Number:</strong> #{{invoice.invoiceNumber}} <br />
              <strong>Invoice Date:</strong> {{formatDate invoice.issueDate}}
            </div>
          </div>
        </div>

        <!-- Billed To / From Section -->
        <div style="padding: 24px 24px 18px; display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
          <div>
            <div style="font-size: 10px; font-weight: 800; color: {{template.primaryColor}}; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 6px;">Invoice To:</div>
            <div style="font-size: 13px; font-weight: 800; color: #1e293b;">{{client.name}}</div>
            {{#if client.company}}<div style="font-size: 10px; color: #64748b; margin-top: 2px;">{{client.company}}</div>{{/if}}
            <div style="font-size: 10px; color: #64748b; margin-top: 2px;">Phone: {{client.phone}}</div>
            <div style="font-size: 10px; color: #64748b;">Email: {{client.email}}</div>
          </div>
          <div>
            <div style="font-size: 10px; font-weight: 800; color: {{template.primaryColor}}; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 6px;">Invoice From:</div>
            <div style="font-size: 13px; font-weight: 800; color: #1e293b;">{{business.companyName}}</div>
            <div style="font-size: 10px; color: #64748b; margin-top: 2px;">{{business.address}}, {{business.city}}</div>
            <div style="font-size: 10px; color: #64748b; margin-top: 2px;">Phone: {{business.phone}}</div>
            <div style="font-size: 10px; color: #64748b;">Email: {{business.email}}</div>
          </div>
        </div>

        <!-- Line Items Table -->
        <div style="padding: 0 24px 20px;">
          <table style="width: 100%; border-collapse: collapse; border-radius: 6px; overflow: hidden; border: 1px solid #e2e8f0;">
            <thead>
              <tr>
                <th style="padding: 8px 10px; background-color: {{template.primaryColor}}; color: #ffffff; font-size: 9.5px; font-weight: 700; text-transform: uppercase; width: 45px; text-align: center; border: none;">No.</th>
                <th style="padding: 8px 10px; background-color: {{template.primaryColor}}; color: #ffffff; font-size: 9.5px; font-weight: 700; text-transform: uppercase; text-align: left; border: none;">Product Description</th>
                <th style="padding: 8px 10px; background-color: #1e2d42; color: #ffffff; font-size: 9.5px; font-weight: 700; text-transform: uppercase; text-align: right; width: 90px; border: none;">Price</th>
                <th style="padding: 8px 10px; background-color: #1e2d42; color: #ffffff; font-size: 9.5px; font-weight: 700; text-transform: uppercase; text-align: center; width: 60px; border: none;">Qty.</th>
                <th style="padding: 8px 10px; background-color: #1e2d42; color: #ffffff; font-size: 9.5px; font-weight: 700; text-transform: uppercase; text-align: right; width: 95px; border: none;">Total</th>
              </tr>
            </thead>
            <tbody>
              {{#each invoice.items}}
                <tr style="background-color: {{#if @index}}#f8fafc{{else}}#ffffff{{/if}}; border-bottom: 1px solid #e2e8f0;">
                  <td style="padding: 10px; font-size: 10px; font-weight: 700; color: #475569; text-align: center;">{{plusOne @index}}</td>
                  <td style="padding: 10px; font-size: 10.5px; color: #1e293b; font-weight: 600;">
                    <div>{{this.description}}</div>
                    <div style="font-size: 9px; color: #94a3b8; font-style: italic; font-weight: 400; margin-top: 2px;">SKU: PRD-{{@index}} · Warranty Applicable</div>
                  </td>
                  <td style="padding: 10px; font-size: 10.5px; color: #475569; text-align: right;">{{formatCurrency this.unitPrice ../invoice.currency}}</td>
                  <td style="padding: 10px; font-size: 10.5px; color: #475569; text-align: center;">{{this.quantity}}</td>
                  <td style="padding: 10px; font-size: 10.5px; font-weight: 700; color: #0f172a; text-align: right;">{{formatCurrency this.total ../invoice.currency}}</td>
                </tr>
              {{/each}}
            </tbody>
          </table>
        </div>
      </div>

    {{else if (eq template.theme "studio")}}
      <!-- =======================================
           DESIGN STUDIO THEME LAYOUT
           ======================================= -->
      <div style="background-color: #ffffff; border-radius: 8px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 12px rgba(0,0,0,0.05); margin-bottom: 20px;">
        <!-- Top Blue Banner -->
        <div style="
          background-color: {{template.primaryColor}};
          height: 75px;
          padding: 0 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          position: relative;
          overflow: hidden;
        ">
          <!-- Left Logo -->
          <div style="display: flex; align-items: center; gap: 10px; z-index: 2;">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2px; width: 26px; height: 26px;">
              <div style="background-color: #cca355; border-top-left-radius: 4px;"></div>
              <div style="background-color: #ffffff; border-top-right-radius: 4px;"></div>
              <div style="background-color: #ffffff; border-bottom-left-radius: 4px;"></div>
              <div style="background-color: #cca355; border-bottom-right-radius: 4px;"></div>
            </div>
            <div>
              <div style="font-size: 15px; font-weight: 900; color: #ffffff; letter-spacing: 0.5px; text-transform: uppercase; line-height: 1;">{{business.companyName}}</div>
              <div style="font-size: 8px; color: rgba(255,255,255,0.7); text-transform: uppercase; letter-spacing: 0.5px; margin-top: 1px;">Your Tagline Here</div>
            </div>
          </div>

          <!-- Center Cross Grid Pattern -->
          <div style="
            display: flex;
            flex-direction: column;
            gap: 3px;
            font-size: 8px;
            color: rgba(255,255,255,0.5);
            font-weight: 700;
            z-index: 2;
            line-height: 1;
          ">
            <div>× × ×</div>
            <div>× × ×</div>
            <div>× × ×</div>
          </div>

          <!-- Right Golden Ring Arcs -->
          <div style="
            position: absolute;
            right: -10px;
            top: -15px;
            width: 90px;
            height: 90px;
            border: 4px double #cca355;
            border-radius: 50%;
            opacity: 0.6;
            z-index: 1;
          "></div>
          <div style="
            position: absolute;
            right: -25px;
            top: -25px;
            width: 110px;
            height: 110px;
            border: 2px solid #cca355;
            border-radius: 50%;
            opacity: 0.4;
            z-index: 1;
          "></div>
        </div>

        <!-- Sawtooth Saw Divider -->
        <div style="position: relative; width: 100%; height: 8px; background-color: {{template.primaryColor}}; overflow: hidden; margin-top: -1px;">
          <svg viewBox="0 0 100 8" preserveAspectRatio="none" style="width: 100%; height: 8px; display: block;">
            <polygon points="0,8 2.5,0 5,8 7.5,0 10,8 12.5,0 15,8 17.5,0 20,8 22.5,0 25,8 27.5,0 30,8 32.5,0 35,8 37.5,0 40,8 42.5,0 45,8 47.5,0 50,8 52.5,0 55,8 57.5,0 60,8 62.5,0 65,8 67.5,0 70,8 72.5,0 75,8 77.5,0 80,8 82.5,0 85,8 87.5,0 90,8 92.5,0 95,8 97.5,0 100,8" style="fill: #ffffff;" />
          </svg>
        </div>

        <!-- Invoice Meta Section -->
        <div style="padding: 24px 24px 14px; display: flex; justify-content: space-between; align-items: flex-start;">
          <div>
            <div style="border-left: 4px solid #cca355; padding-left: 10px;">
              <h1 style="font-size: 24px; font-weight: 900; color: #0d1b2a; text-transform: uppercase; letter-spacing: 0.5px; margin: 0; line-height: 1;">Invoice</h1>
            </div>
            <div style="font-size: 9.5px; color: #475569; margin-top: 10px; line-height: 1.5;">
              <strong>No.</strong> <span style="color: #cca355; font-weight: 800;">#{{invoice.invoiceNumber}}</span> <br />
              <strong>Date.</strong> {{formatDate invoice.issueDate}} <br />
              <strong>Due Date.</strong> {{formatDate invoice.dueDate}}
            </div>
          </div>

          <div style="text-align: right; font-size: 9.5px; color: #64748b; line-height: 1.4;">
            <div style="font-size: 8.5px; font-weight: 700; text-transform: uppercase; color: #94a3b8; margin-bottom: 2px;">Invoice To.</div>
            <div style="font-size: 13px; font-weight: 800; color: #0d1b2a;">{{client.name}}</div>
            <div style="color: #475569;">Phone: {{client.phone}}</div>
            <div style="color: #475569;">Email: {{client.email}}</div>
            {{#if client.company}}<div style="color: #475569;">{{client.company}}</div>{{/if}}
          </div>
        </div>

        <!-- Line Items Table -->
        <div style="padding: 0 24px;">
          <table style="width: 100%; border-collapse: collapse;">
            <thead>
              <tr style="background-color: #eef0f2; border-bottom: 1px solid #cbd5e1;">
                <th style="padding: 8px 10px; font-size: 9.5px; font-weight: 700; color: #1e293b; text-transform: uppercase; text-align: center; width: 50px;">Qty</th>
                <th style="padding: 8px 10px; font-size: 9.5px; font-weight: 700; color: #1e293b; text-transform: uppercase; text-align: left;">Item Description</th>
                <th style="padding: 8px 10px; font-size: 9.5px; font-weight: 700; color: #1e293b; text-transform: uppercase; text-align: right; width: 100px;">Price</th>
                <th style="padding: 8px 10px; font-size: 9.5px; font-weight: 700; color: #1e293b; text-transform: uppercase; text-align: right; width: 120px;">Total</th>
              </tr>
            </thead>
            <tbody>
              {{#each invoice.items}}
                <tr style="border-bottom: 1px solid #e2e8f0;">
                  <td style="padding: 10px; font-size: 10.5px; color: #1e293b; font-weight: 700; text-align: center;">{{this.quantity}}</td>
                  <td style="padding: 10px; font-size: 10.5px; color: #1e293b; font-weight: 600;">{{this.description}}</td>
                  <td style="padding: 10px; font-size: 10.5px; color: #475569; text-align: right;">{{formatCurrency this.unitPrice ../invoice.currency}}</td>
                  <td style="padding: 10px; font-size: 10.5px; font-weight: 700; color: #0d1b2a; text-align: right;">{{formatCurrency this.total ../invoice.currency}}</td>
                </tr>
              {{/each}}
            </tbody>
          </table>
        </div>
      </div>

    {{else if (eq template.theme "cashmemo")}}
      <!-- =======================================
           CASH MEMO THEME LAYOUT
           ======================================= -->
      <div style="background-color: #ffffff; border-radius: 8px; overflow: hidden; border: 1.5px solid #cca355; margin-bottom: 20px; box-shadow: 0 4px 12px rgba(0,0,0,0.04); padding: 24px;">
        <!-- Header: Logo & Company details -->
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px;">
          <!-- Left Logo & Name -->
          <div style="display: flex; align-items: center; gap: 12px;">
            {{#if template.showLogo}}
              {{#if business.logoUrl}}
                <img src="{{business.logoUrl}}" style="max-height: 48px; max-width: 90px; object-fit: contain;" alt="Logo" />
              {{else}}
                <div style="position: relative; width: 36px; height: 36px; display: inline-block;">
                  <div style="position: absolute; width: 22px; height: 22px; background-color: #0d1b2a; transform: rotate(45deg); left: 7px; top: 2px;"></div>
                  <div style="position: absolute; width: 22px; height: 22px; background-color: #cca355; transform: rotate(45deg); left: 7px; top: 12px; opacity: 0.8;"></div>
                </div>
              {{/if}}
            {{/if}}
            <div>
              <div style="font-size: 16px; font-weight: 900; color: #0d1b2a; text-transform: uppercase; letter-spacing: 0.5px; line-height: 1.1;">{{business.companyName}}</div>
              <div style="font-size: 8.5px; color: #cca355; text-transform: uppercase; font-weight: 700; letter-spacing: 0.5px; margin-top: 2px;">Spread Business Private Limited</div>
            </div>
          </div>

          <!-- Right Business Details -->
          <div style="text-align: right; font-size: 9.5px; color: #475569; line-height: 1.5;">
            <div><span style="color: #cca355;">⊙</span> <span style="font-weight: 700;">CEO:</span> Asad Raza</div>
            <div><span style="color: #cca355;">⊙</span> <span style="font-weight: 700;">Website:</span> www.spread.business</div>
            <div><span style="color: #cca355;">⊙</span> <span style="font-weight: 700;">Email:</span> {{business.email}}</div>
          </div>
        </div>

        <!-- Cash Memo Title Divider -->
        <div style="border-top: 1px solid #cca355; margin-top: 18px; margin-bottom: 14px; text-align: center; position: relative; height: 10px;">
          <span style="
            position: relative;
            top: -10px;
            background-color: #ffffff;
            padding: 0 16px;
            font-size: 13px;
            font-weight: 900;
            color: #0d1b2a;
            text-transform: uppercase;
            letter-spacing: 1px;
            border: 1.5px solid #cca355;
            border-radius: 4px;
            display: inline-block;
          ">
            Cash Memo / Invoice
          </span>
        </div>
        <div style="font-size: 10px; color: #cca355; text-align: center; margin-top: -6px; margin-bottom: 14px;">❃ ═══ ❃ ═══ ❃</div>

        <!-- Customer Information & Reference Details -->
        <div style="display: grid; grid-template-columns: 1.3fr 1fr; gap: 24px; margin-bottom: 16px;">
          <div>
            <div style="
              background-color: #0d1b2a;
              color: #ffffff;
              font-size: 9.5px;
              font-weight: 800;
              padding: 4px 10px;
              text-transform: uppercase;
              letter-spacing: 0.5px;
              border-radius: 2px;
              margin-bottom: 8px;
            ">
              Customer Information
            </div>
            <div style="display: flex; flex-direction: column; gap: 6px;">
              <div style="display: flex; align-items: center;">
                <span style="width: 75px; font-size: 10px; font-weight: 700; color: #475569;">Name</span>
                <span style="font-size: 10px; color: #475569; margin-right: 4px;">:</span>
                <div style="flex: 1; border-bottom: 1px dashed #cca355; font-size: 10.5px; font-weight: 600; color: #1e293b; padding-left: 4px;">{{client.name}}</div>
              </div>
              <div style="display: flex; align-items: center;">
                <span style="width: 75px; font-size: 10px; font-weight: 700; color: #475569;">Address</span>
                <span style="font-size: 10px; color: #475569; margin-right: 4px;">:</span>
                <div style="flex: 1; border-bottom: 1px dashed #cca355; font-size: 10.5px; color: #475569; padding-left: 4px;">{{client.company}}</div>
              </div>
              <div style="display: flex; align-items: center;">
                <span style="width: 75px; font-size: 10px; font-weight: 700; color: #475569;">Contact No.</span>
                <span style="font-size: 10px; color: #475569; margin-right: 4px;">:</span>
                <div style="flex: 1; border-bottom: 1px dashed #cca355; font-size: 10.5px; color: #475569; padding-left: 4px;">{{client.phone}}</div>
              </div>
            </div>
          </div>

          <div style="
            border: 1px solid #0d1b2a;
            border-radius: 4px;
            padding: 10px 14px;
            display: flex;
            flex-direction: column;
            justify-content: center;
            gap: 6px;
          ">
            <div style="display: flex; justify-content: space-between; font-size: 10px;">
              <span style="font-weight: 700; color: #475569;">Invoice No.</span>
              <span style="font-family: monospace; font-weight: 700; color: #0d1b2a;">: #{{invoice.invoiceNumber}}</span>
            </div>
            <div style="display: flex; justify-content: space-between; font-size: 10px;">
              <span style="font-weight: 700; color: #475569;">Date</span>
              <span style="font-weight: 700; color: #0d1b2a;">: {{formatDate invoice.issueDate}}</span>
            </div>
          </div>
        </div>

        <!-- Table Area -->
        <table style="width: 100%; border-collapse: collapse; border: 1px solid #0d1b2a;">
          <thead>
            <tr style="background-color: #0d1b2a; color: #ffffff;">
              <th style="border: 1px solid #0d1b2a; padding: 6px 4px; font-size: 9.5px; font-weight: 700; text-transform: uppercase; text-align: center; width: 45px; border-bottom: none;">Sr. No.</th>
              <th style="border: 1px solid #0d1b2a; padding: 6px 10px; font-size: 9.5px; font-weight: 700; text-transform: uppercase; text-align: left; border-bottom: none;">Description</th>
              <th style="border: 1px solid #0d1b2a; padding: 6px 4px; font-size: 9.5px; font-weight: 700; text-transform: uppercase; text-align: center; width: 65px; border-bottom: none;">Quantity</th>
              <th style="border: 1px solid #0d1b2a; padding: 6px 10px; font-size: 9.5px; font-weight: 700; text-transform: uppercase; text-align: right; width: 85px; border-bottom: none;">Rate</th>
              <th style="border: 1px solid #0d1b2a; padding: 6px 10px; font-size: 9.5px; font-weight: 700; text-transform: uppercase; text-align: right; width: 100px; border-bottom: none;">Amount</th>
            </tr>
          </thead>
          <tbody>
            {{#each invoice.items}}
              <tr style="border-bottom: 1px solid #e2e8f0;">
                <td style="border: 1px solid #cbd5e1; padding: 8px 4px; font-size: 10px; color: #475569; text-align: center;">{{plusOne @index}}</td>
                <td style="border: 1px solid #cbd5e1; padding: 8px 10px; font-size: 10.5px; color: #1e293b; font-weight: 600;">{{this.description}}</td>
                <td style="border: 1px solid #cbd5e1; padding: 8px 4px; font-size: 10px; color: #475569; text-align: center;">{{this.quantity}}</td>
                <td style="border: 1px solid #cbd5e1; padding: 8px 10px; font-size: 10px; color: #475569; text-align: right;">{{formatCurrency this.unitPrice ../invoice.currency}}</td>
                <td style="border: 1px solid #cbd5e1; padding: 8px 10px; font-size: 10.5px; font-weight: 700; color: #0d1b2a; text-align: right;">{{formatCurrency this.total ../invoice.currency}}</td>
              </tr>
            {{/each}}
          </tbody>
        </table>
      </div>

    {{else}}
      <!-- =======================================
           CLASSIC THEME LAYOUT (DEFAULT)
           ======================================= -->
      <div class="classic-header">
        <div>
          {{#if (eq template.showLogo false)}}
            <h2 class="classic-title">{{business.companyName}}</h2>
          {{else}}
            {{#if business.logoUrl}}
              <img src="{{business.logoUrl}}" class="brand-logo" alt="Company Logo" />
            {{else}}
              <h2 class="classic-title">{{business.companyName}}</h2>
            {{/if}}
          {{/if}}
          <div class="classic-meta">
            {{business.address}}{{#if business.city}}, {{business.city}}{{/if}}, {{business.country}}<br/>
            Phone: {{business.phone}} | Email: {{business.email}}
            {{#unless (and (eq template.showBIN false) (eq template.showTIN false))}}
              <br/>
              {{#unless (eq template.showBIN false)}}
                <strong>BIN:</strong> {{#if business.bin}}{{business.bin}}{{else}}{{#if business.taxNumber}}{{business.taxNumber}}{{else}}004589214-0101{{/if}}{{/if}}
              {{/unless}}
              {{#unless (or (eq template.showBIN false) (eq template.showTIN false))}} | {{/unless}}
              {{#unless (eq template.showTIN false)}}
                <strong>TIN:</strong> {{#if business.tin}}{{business.tin}}{{else}}784512963012{{/if}}
              {{/unless}}
            {{/unless}}
          </div>
        </div>

        <div class="invoice-title-block">
          <div class="invoice-badge">INVOICE</div>
          <div class="invoice-number"># {{invoice.invoiceNumber}}</div>
          {{#if invoice.status}}
            {{#unless (eq invoice.status "DRAFT")}}
              <div>
                <span class="status-pill status-{{invoice.status}}">{{invoice.status}}</span>
              </div>
            {{/unless}}
          {{/if}}
        </div>
      </div>

      <div class="classic-dates-bar">
        <div class="dates-item">
          <span class="dates-label">Issue Date</span>
          <span class="dates-val">{{formatDate invoice.issueDate}}</span>
        </div>
        <div class="dates-item">
          <span class="dates-label">Payment Due Date</span>
          <span class="dates-val">{{#if invoice.dueDate}}{{formatDate invoice.dueDate}}{{else}}On Receipt{{/if}}</span>
        </div>
        <div class="dates-item">
          <span class="dates-label">Currency</span>
          <span class="dates-val">{{invoice.currency}} (৳)</span>
        </div>
      </div>

      <div class="classic-identity-grid">
        <div class="identity-box">
          <h4 style="border-bottom: 1px solid #CBD5E1; padding-bottom: 2px; margin-bottom: 6px;">Issued By (Vendor):</h4>
          <p style="margin-bottom: 2px;"><strong>Company Name:</strong> <span style="font-weight: 800; font-size: 12px; color: {{template.primaryColor}};">{{business.companyName}}</span></p>
          {{#if invoice.billedBy}}
            <p style="margin-top: 3px;"><strong>Billed By:</strong> <span style="font-weight: 700; color: #1e293b;">{{invoice.billedBy}}</span></p>
          {{/if}}
        </div>

        <div class="identity-box">
          <h4 style="border-bottom: 1px solid #CBD5E1; padding-bottom: 2px; margin-bottom: 6px;">Billed To (Client):</h4>
          <p style="margin-bottom: 2px;"><strong>Client Name:</strong> <span style="font-weight: 800; font-size: 12px; color: #0f172a;">{{client.name}}</span></p>
          {{#if client.company}}<p style="margin-bottom: 2px;"><strong>Company Name:</strong> <span style="font-weight: 700; color: #1e293b;">{{client.company}}</span></p>{{/if}}
          <p style="margin-bottom: 2px;"><strong>Address:</strong> {{client.address}}{{#if client.city}}, {{client.city}}{{/if}}</p>
          {{#if client.phone}}<p><strong>Contact:</strong> {{client.phone}}</p>{{/if}}
        </div>
      </div>

      <table class="classic-items-table">
        <thead>
          <tr>
            <th>Description</th>
            <th class="text-center">QTY</th>
            <th class="text-right">Unit Price</th>
            {{#if template.showDiscount}}<th class="text-right">Discount</th>{{/if}}
            {{#if template.showTax}}<th class="text-right">VAT %</th>{{/if}}
            <th class="text-right">Line Total</th>
          </tr>
        </thead>
        <tbody>
          {{#each invoice.items}}
            <tr>
              <td><strong>{{this.description}}</strong></td>
              <td class="text-center">{{this.quantity}}</td>
              <td class="text-right">{{formatCurrency this.unitPrice ../invoice.currency}}</td>
              {{#if ../template.showDiscount}}
                <td class="text-right">{{formatCurrency this.discount ../invoice.currency}}</td>
              {{/if}}
              {{#if ../template.showTax}}
                <td class="text-right">{{#if this.vatRate}}{{this.vatRate}}%{{else}}15%{{/if}}</td>
              {{/if}}
              <td class="text-right" style="font-weight: 700;">{{formatCurrency this.total ../invoice.currency}}</td>
            </tr>
          {{/each}}
        </tbody>
      </table>
    {{/if}}

    <!-- ── SHARED FOOTER & PAYMENT SUMMARY (ONLY FOR NON-SIDEBAR/NON-MINIMAL OR MERGED) ── -->
    {{#if (eq template.theme "sidebar")}}
      <!-- Left column bank info / notes inside sidebar page bottom -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 15px;">
        <div class="payment-instructions">
          <h5>Bank Transfer & Payment Options</h5>
          {{#if business.bankName}}
            <div class="bank-detail-row"><span style="color: #64748B;">Bank:</span> <strong>{{business.bankName}}</strong></div>
            <div class="bank-detail-row"><span style="color: #64748B;">Account:</span> <strong>{{maskAccount business.accountNumber}}</strong></div>
          {{/if}}
          {{#if business.bkashMerchant}}
            <div style="margin-top: 5px; font-size: 9px;">bKash: {{business.bkashMerchant}}</div>
          {{/if}}
        </div>
        <div class="summary-box">
          <div class="summary-row">
            <span>Subtotal:</span>
            <span>{{formatCurrency invoice.subtotal invoice.currency}}</span>
          </div>
          {{#if template.showDiscount}}
            <div class="summary-row">
              <span>Discount:</span>
              <span style="color: #16A34A;">-{{formatCurrency invoice.discountTotal invoice.currency}}</span>
            </div>
          {{/if}}
          {{#if template.showTax}}
            <div class="summary-row">
              <span>VAT:</span>
              <span>+{{formatCurrency invoice.taxTotal invoice.currency}}</span>
            </div>
          {{/if}}
        </div>
      </div>
      
      <div class="footer-validation" style="margin-top: 25px;">
        <div class="terms-block">
          {{#if invoice.notes}}
            <h5>Notes:</h5>
            <p>{{invoice.notes}}</p>
          {{/if}}
        </div>
        <div class="validation-box">
          {{#if template.showSignature}}
            {{#if business.signatureUrl}}
              <div class="sig-container">
                <img src="{{business.signatureUrl}}" class="validation-img" alt="Authorized Signature" />
                <div class="signature-line"></div>
                <div class="val-label">Authorized Signature</div>
              </div>
            {{/if}}
          {{/if}}
        </div>
      </div>

    {{else if (eq template.theme "minimal")}}
      <!-- Minimalist payment/totals -->
      <div style="display: grid; grid-template-columns: 1.2fr 1fr; gap: 20px; margin-top: 15px; align-items: start;">
        <div class="payment-instructions" style="background: transparent; border: none; padding: 0;">
          {{#if business.bankName}}
            <p style="font-size: 10px; color: #64748B;">Bank Info: {{business.bankName}} / A/C: {{maskAccount business.accountNumber}}</p>
          {{/if}}
        </div>
        <div class="summary-box" style="border: none; padding: 0;">
          <div class="summary-row">
            <span>Amount Paid:</span>
            <span>{{formatCurrency invoice.paidAmount invoice.currency}}</span>
          </div>
          <div class="summary-row" style="font-weight: 700; color: #EF4444; border-top: 1px solid #E2E8F0; padding-top: 6px; margin-top: 4px;">
            <span>Net Due:</span>
            <span>{{formatCurrency invoice.dueAmount invoice.currency}}</span>
          </div>
        </div>
      </div>

    {{else if (eq template.theme "ecommerce")}}
      <!-- =======================================
           E-COMMERCE BOTTOM & FOOTER (FREEPIK STYLE)
           ======================================= -->
      <div style="display: grid; grid-template-columns: 1.2fr 1fr; gap: 20px; padding: 0 24px 20px;">
        <!-- Left: Payment details & signature -->
        <div style="display: flex; flex-direction: column; justify-content: space-between; height: 100%;">
          <div class="payment-instructions" style="flex: 1;">
            <h5>Bank Transfer & Payment Options</h5>
            {{#if business.bankName}}
              <div class="bank-detail-row"><span style="color: #64748B;">Bank Name:</span> <strong>{{business.bankName}}</strong></div>
              <div class="bank-detail-row"><span style="color: #64748B;">Account No:</span> <strong>{{maskAccount business.accountNumber}}</strong></div>
            {{/if}}
            {{#if business.bkashMerchant}}
              <div style="margin-top: 5px;"><span class="mfs-pill">bKash: {{business.bkashMerchant}}</span></div>
            {{/if}}
          </div>
          
          <div style="margin-top: 25px; width: 140px; text-align: center;">
            <div style="font-family: 'Playfair Display', Georgia, serif; font-style: italic; font-size: 15px; color: #1e2d42; border-bottom: 1px dashed #cbd5e1; padding-bottom: 4px;">
              Jhone Smith
            </div>
            <div style="font-size: 8.5px; font-weight: 700; color: #94A3B8; text-transform: uppercase; margin-top: 4px;">Authorized sign</div>
          </div>
        </div>

        <!-- Right: Totals summary -->
        <div class="summary-box">
          <div class="summary-row">
            <span>Subtotal:</span>
            <span style="font-weight: 600;">{{formatCurrency invoice.subtotal invoice.currency}}</span>
          </div>
          {{#if template.showDiscount}}
            <div class="summary-row">
              <span>Total Discount:</span>
              <span style="font-weight: 600; color: #16A34A;">- {{formatCurrency invoice.discountTotal invoice.currency}}</span>
            </div>
          {{/if}}
          {{#if template.showTax}}
            <div class="summary-row">
              <span>NBR VAT Total:</span>
              <span style="font-weight: 600;">+ {{formatCurrency invoice.taxTotal invoice.currency}}</span>
            </div>
          {{/if}}
          <div class="summary-row" style="background-color: {{template.primaryColor}}; border-radius: 6px; padding: 10px 14px; color: #ffffff; font-size: 13.5px; font-weight: 800; margin-top: 8px; display: flex; justify-content: space-between;">
            <span>Total:</span>
            <span>{{formatCurrency invoice.grandTotal invoice.currency}}</span>
          </div>
        </div>
      </div>

      {{#if template.showTerms}}
        <div style="padding: 10px 24px 20px; border-top: 1px solid #f1f5f9;">
          <h5 style="font-size: 10px; font-weight: 800; color: {{template.primaryColor}}; text-transform: uppercase; margin-bottom: 4px;">Terms & Conditions:</h5>
          <p style="font-size: 9px; color: #94A3B8; line-height: 1.4;">
            {{#if invoice.terms}}{{invoice.terms}}{{else}}Standard payment terms apply. Product returns are accepted within 7 business days with valid receipt and original packaging intact.{{/if}}
          </p>
        </div>
      {{/if}}

      <!-- Full width Navy footer -->
      <div style="background-color: #1e2d42; color: #ffffff; padding: 12px 24px; display: flex; justify-content: space-between; align-items: center; border-radius: 0 0 8px 8px; font-size: 9.5px; margin-top: 10px;">
        <div style="display: flex; gap: 14px;">
          <span>📞 +123 4567 8910</span>
          <span>✉️ {{business.email}}</span>
          <span>📍 {{business.city}}</span>
        </div>
        <div style="font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;">
          Thank You For Your Business
        </div>
      </div>

    {{else if (eq template.theme "studio")}}
      <!-- =======================================
           DESIGN STUDIO BOTTOM & FOOTER
           ======================================= -->
      <!-- Calculations & Payment details -->
      <div style="padding: 20px 24px 14px; display: grid; grid-template-columns: 1.2fr 1fr; gap: 24px;">
        <div>
          <div style="font-size: 10px; font-weight: 800; color: #0d1b2a; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Payment Method.</div>
          <div style="font-size: 9.5px; color: #64748b; line-height: 1.5;">
            Account {{maskAccount business.accountNumber}} <br />
            A/C Name {{business.companyName}} Bank Details.
          </div>
        </div>

        <div style="display: flex; flex-direction: column; gap: 6px; font-size: 10px;">
          <div style="display: flex; justify-content: space-between; color: #64748b;">
            <span>Sub-Total:</span>
            <span style="font-weight: 600; color: #1e293b;">{{formatCurrency invoice.subtotal invoice.currency}}</span>
          </div>
          {{#if template.showTax}}
            <div style="display: flex; justify-content: space-between; color: #64748b;">
              <span>Tax Vat (15%):</span>
              <span style="font-weight: 600; color: #1e293b;">{{formatCurrency invoice.taxTotal invoice.currency}}</span>
            </div>
          {{/if}}
          <div style="
            display: flex;
            justify-content: space-between;
            padding: 10px 14px;
            margin-top: 6px;
            background-color: {{template.primaryColor}};
            border-radius: 4px;
            color: #ffffff;
            font-size: 12px;
            font-weight: 800;
          ">
            <span>Total:</span>
            <span>{{formatCurrency invoice.grandTotal invoice.currency}}</span>
          </div>
        </div>
      </div>

      <!-- Footer details (Terms / Arches / Sign) -->
      <div style="padding: 10px 24px 24px; display: grid; grid-template-columns: 1.2fr 1.3fr; gap: 20px; align-items: flex-end; border-top: 1px solid #f1f5f9; padding-top: 14px;">
        <!-- Left Terms & Branding arches -->
        <div>
          {{#if template.showTerms}}
            <div>
              <div style="font-size: 9.5px; font-weight: 800; color: #0d1b2a; text-transform: uppercase; margin-bottom: 4px;">Terms & Condition.</div>
              <p style="font-size: 8.5px; color: #94a3b8; line-height: 1.4; margin: 0;">
                {{#if invoice.terms}}{{invoice.terms}}{{else}}Lorem ipsum dolor siteding bind consectetuer nonummy convallis ameted consect stetuer magnagring conval sited moring.{{/if}}
              </p>
            </div>
          {{/if}}

          <!-- Branding arches graphics -->
          <div style="display: flex; gap: 14px; align-items: center; margin-top: 10px;">
            <!-- Arches -->
            <div style="position: relative; width: 65px; height: 35px; overflow: hidden; display: inline-block;">
              <div style="position: absolute; width: 50px; height: 50px; border: 6px solid #cca355; border-radius: 50%; left: 7px; top: 5px;"></div>
              <div style="position: absolute; width: 30px; height: 30px; border: 6px solid #1e2d42; border-radius: 50%; left: 17px; top: 15px;"></div>
            </div>
            <!-- Cross grid bottom -->
            <div style="
              display: flex;
              flex-direction: column;
              gap: 2px;
              font-size: 7px;
              color: #cca355;
              font-weight: 700;
              line-height: 1;
              user-select: none;
            ">
              <div>× × ×</div>
              <div>× × ×</div>
            </div>
          </div>
        </div>

        <!-- Right Signature & Contact Box -->
        <div style="display: flex; flex-direction: column; gap: 14px; align-items: flex-end;">
          <!-- Sign block -->
          <div style="text-align: right; width: 140px;">
            <div style="font-size: 8.5px; font-weight: 700; color: #94a3b8; text-transform: uppercase;">Lauras Smith</div>
            <div style="font-size: 8.5px; color: #cca355; font-weight: 600;">Accountants</div>
            <div style="border-bottom: 1px solid #cbd5e1; height: 24px; font-style: italic; font-family: Georgia, serif; font-size: 13px; color: #cca355; display: flex; align-items: center; justify-content: flex-end; padding-right: 8px;">
              Lauras Smith
            </div>
          </div>

          <!-- Contact box -->
          <div style="
            border: 1px solid #cca355;
            border-radius: 4px;
            padding: 8px 10px;
            width: 100%;
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 6px 12px;
            font-size: 8.5px;
            color: #475569;
          ">
            <div style="display: flex; align-items: center; gap: 4px;">
              <span style="color: {{template.primaryColor}};">📞</span> 031 333 666 9999
            </div>
            <div style="display: flex; align-items: center; gap: 4px;">
              <span style="color: {{template.primaryColor}};">✉️</span> {{business.email}}
            </div>
            <div style="display: flex; align-items: center; gap: 4px;">
              <span style="color: {{template.primaryColor}};">🌐</span> {{business.companyName}}.com
            </div>
            <div style="display: flex; align-items: center; gap: 4px;">
              <span style="color: {{template.primaryColor}};">📍</span> Fort Wayne, NY
            </div>
          </div>
        </div>
      </div>

    {{else if (eq template.theme "cashmemo")}}
      <!-- =======================================
           CASH MEMO BOTTOM & FOOTER
           ======================================= -->
      <!-- Calculations and Footer Grid -->
      <div style="display: grid; grid-template-columns: 1.3fr 1fr; gap: 24px; padding: 14px 24px 0 24px;">
        <!-- Left Info / Stamp -->
        <div style="display: flex; flex-direction: column; justify-content: space-between;">
          <div style="display: flex; align-items: center; gap: 4px;">
            <span style="font-size: 9.5px; font-weight: 700; color: #475569;">Amount in Words:</span>
            <div style="flex: 1; border-bottom: 1px solid #cbd5e1; font-size: 9.5px; font-style: italic; color: #64748b; padding-bottom: 2px;">
              Three Thousand Four Hundred Sixty Five BDT Only.
            </div>
          </div>

          <!-- Terms and Conditions block -->
          {{#if template.showTerms}}
            <div style="margin-top: 12px;">
              <div style="font-size: 9px; font-weight: 800; color: #cca355; text-transform: uppercase; margin-bottom: 4px;">Terms & Conditions:</div>
              <ul style="list-style-type: disc; padding-left: 12px; margin: 0; font-size: 8px; color: #64748b; line-height: 1.3;">
                <li>All payments are to be made in full at the time of purchase.</li>
                <li>No exchange or refund on printed products.</li>
                <li>The company is not responsible for unforeseen delays.</li>
              </ul>
            </div>
          {{/if}}
        </div>

        <!-- Right Totals Box -->
        <div>
          <table style="width: 100%; border-collapse: collapse; border: 1px solid #0d1b2a; font-size: 10px;">
            <tbody>
              <tr>
                <td style="border: 1px solid #0d1b2a; padding: 6px 10px; font-weight: 700; color: #475569;">Subtotal</td>
                <td style="border: 1px solid #0d1b2a; padding: 6px 10px; text-align: right; font-weight: 600;">{{formatCurrency invoice.subtotal invoice.currency}}</td>
              </tr>
              {{#if template.showTax}}
                <tr>
                  <td style="border: 1px solid #0d1b2a; padding: 6px 10px; font-weight: 700; color: #475569;">Tax (10%)</td>
                  <td style="border: 1px solid #0d1b2a; padding: 6px 10px; text-align: right; font-weight: 600;">{{formatCurrency invoice.taxTotal invoice.currency}}</td>
                </tr>
              {{/if}}
              <tr style="background-color: #0d1b2a; color: #ffffff;">
                <td style="border: 1px solid #0d1b2a; padding: 8px 10px; font-weight: 900;">Grand Total</td>
                <td style="border: 1px solid #0d1b2a; padding: 8px 10px; text-align: right; font-weight: 900; font-size: 11.5px;">{{formatCurrency invoice.grandTotal invoice.currency}}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Stamp & Sign row -->
      <div style="display: flex; justify-content: space-between; align-items: flex-end; padding: 20px 24px; border-radius: 0 0 8px 8px;">
        <div style="width: 150px;">
          <!-- Decorative gold tagline -->
          <div style="border-top: 1px solid #cca355; padding-top: 4px;">
            <div style="font-family: Georgia, serif; font-style: italic; font-size: 11px; color: #cca355; text-align: center;">
              Thank you for your business!
            </div>
          </div>
        </div>
        <div style="display: flex; gap: 24px; align-items: center;">
          <!-- Stamp block -->
          <div style="
            width: 58px;
            height: 58px;
            border-radius: 50%;
            border: 1px dotted #cca355;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 7.5px;
            color: #cca355;
            font-weight: 700;
            text-transform: uppercase;
            text-align: center;
            line-height: 1.2;
          ">
            Company<br />Stamp
          </div>
          <!-- Sign block -->
          <div style="width: 140px; text-align: center;">
            <div style="border-bottom: 1px solid #cbd5e1; height: 24px;"></div>
            <div style="font-size: 8.5px; font-weight: 700; color: #64748b; text-transform: uppercase; margin-top: 4px;">Authorized Signature</div>
          </div>
        </div>
      </div>

      <!-- Navy Footer Bar -->
      <div style="
        background-color: #0d1b2a;
        color: #ffffff;
        padding: 8px 16px;
        border-radius: 0 0 8px 8px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 9px;
        margin-top: 10px;
      ">
        <span>🌐 www.spread.business</span>
        <span>✉️ spreadbusinesspvtltd@gmail.com</span>
        <span>🏢 SPREAD BUSINESS PRIVATE LIMITED</span>
      </div>

    {{else}}
      <!-- Default Classic & Modern Bottom Details -->
      <div class="bottom-grid">
        <!-- Payment Methods & Instructions -->
        {{#if (eq template.showBankDetails false)}}
          <div></div>
        {{else}}
          <div class="payment-instructions">
            <h5>BANK & PAYMENT DETAILS</h5>
            {{#if invoice.bankName}}
              <div class="bank-detail-row"><span style="color: #475569;">Bank:</span> <strong>{{invoice.bankName}}</strong></div>
            {{else if business.bankName}}
              <div class="bank-detail-row"><span style="color: #475569;">Bank:</span> <strong>{{business.bankName}}</strong></div>
            {{/if}}

            {{#if invoice.accountName}}
              <div class="bank-detail-row"><span style="color: #475569;">A/C Name:</span> <strong>{{invoice.accountName}}</strong></div>
            {{else if business.accountName}}
              <div class="bank-detail-row"><span style="color: #475569;">A/C Name:</span> <strong>{{business.accountName}}</strong></div>
            {{else if business.companyName}}
              <div class="bank-detail-row"><span style="color: #475569;">A/C Name:</span> <strong>{{business.companyName}}</strong></div>
            {{/if}}

            {{#if invoice.accountNumber}}
              <div class="bank-detail-row"><span style="color: #475569;">A/C No:</span> <strong>{{maskAccount invoice.accountNumber}}</strong></div>
            {{else if business.accountNumber}}
              <div class="bank-detail-row"><span style="color: #475569;">A/C No:</span> <strong>{{maskAccount business.accountNumber}}</strong></div>
            {{/if}}

            {{#if invoice.transactionId}}
              <div class="bank-detail-row"><span style="color: #475569;">Txn ID / Ref:</span> <strong>{{invoice.transactionId}}</strong></div>
            {{/if}}

            {{#if (or invoice.bkashMerchant business.bkashMerchant invoice.nagadMerchant business.nagadMerchant)}}
              <div style="margin-top: 8px; padding-top: 6px; border-top: 1px dashed #CBD5E1;">
                {{#if invoice.bkashMerchant}}
                  <span class="mfs-pill">bKash: {{invoice.bkashMerchant}}</span>
                {{else if business.bkashMerchant}}
                  <span class="mfs-pill">bKash: {{business.bkashMerchant}}</span>
                {{/if}}

                {{#if invoice.nagadMerchant}}
                  <span class="mfs-pill" style="background: #FFEDD5; color: #9A3412;">Nagad: {{invoice.nagadMerchant}}</span>
                {{else if business.nagadMerchant}}
                  <span class="mfs-pill" style="background: #FFEDD5; color: #9A3412;">Nagad: {{business.nagadMerchant}}</span>
                {{/if}}
              </div>
            {{/if}}

            <p style="margin-top: 8px; font-size: 9px; color: #475569; font-style: italic;">
              * Please quote Invoice No. or Transaction ID as payment reference.
            </p>
          </div>
        {{/if}}

        <!-- Financial Summary -->
        <div class="summary-box">
          <div class="summary-row">
            <span>Subtotal:</span>
            <span style="font-weight: 600;">{{formatCurrency invoice.subtotal invoice.currency}}</span>
          </div>

          {{#if template.showDiscount}}
            <div class="summary-row">
              <span>Discount:</span>
              <span style="font-weight: 600; color: #16A34A;">- {{formatCurrency invoice.discountTotal invoice.currency}}</span>
            </div>
          {{/if}}

          <div class="summary-row">
            <span>VAT / TAX Total:</span>
            <span style="font-weight: 600;">+ {{formatCurrency invoice.taxTotal invoice.currency}}</span>
          </div>

          {{#if (gt invoice.shipping 0)}}
            <div class="summary-row">
              <span>Shipping / Handling:</span>
              <span>+ {{formatCurrency invoice.shipping invoice.currency}}</span>
            </div>
          {{/if}}

          <div class="summary-row grand-total" style="border-top: 2px solid {{template.primaryColor}}; border-bottom: 2px solid {{template.primaryColor}}; padding: 8px 0; font-size: 13.5px; font-weight: 800; color: {{template.primaryColor}}; margin-top: 6px; display: flex; justify-content: space-between;">
            <span>Grand Total:</span>
            <span>{{formatCurrency invoice.grandTotal invoice.currency}}</span>
          </div>

          <div class="summary-row due-amount" style="font-size: 12.5px; font-weight: 800; color: #DC2626; padding-top: 5px; display: flex; justify-content: space-between;">
            <span>Amount Due:</span>
            <span>{{formatCurrency invoice.dueAmount invoice.currency}}</span>
          </div>
        </div>
      </div>
    </div> <!-- end invoice-body-content -->

    <div class="invoice-footer-stuck">
      <!-- Stamp & Signature Footer (Receiver Signature Left / Authorized Signatory Right) -->
      <div class="footer-validation" style="display: flex; justify-content: space-between; align-items: flex-end; margin-top: 20px; padding-top: 15px; border-top: 1px solid #E2E8F0;">
        <!-- Customer / Receiver Signature Block (LEFT) -->
        <div class="sig-container" style="text-align: center; min-width: 140px;">
          <div style="height: 35px;"></div>
          <div class="signature-line" style="border-top: 2px solid #cbd5e1; width: 130px; margin: 0 auto 4px auto;"></div>
          <div class="val-label" style="font-size: 9.5px; font-weight: 900; color: #334155; text-transform: uppercase; letter-spacing: 0.5px;">Customer / Received By</div>
        </div>

        <div style="display: flex; gap: 24px; align-items: flex-end;">
          {{#if business.stampUrl}}
            <div class="seal-container" style="text-align: center;">
              <img src="{{business.stampUrl}}" class="validation-img" alt="Official Seal" />
              <div class="val-label" style="font-size: 9px; font-weight: 800; color: #64748b; text-transform: uppercase;">Company Seal</div>
            </div>
          {{/if}}

          {{#if template.showSignature}}
            <div class="sig-container" style="text-align: center; min-width: 140px;">
              {{#if business.signatureUrl}}
                <img src="{{business.signatureUrl}}" class="validation-img" alt="Authorized Signature" />
              {{else}}
                <div style="height: 35px;"></div>
              {{/if}}
              <div class="signature-line" style="border-top: 2px solid {{template.primaryColor}}; width: 130px; margin: 0 auto 4px auto;"></div>
              <div class="val-label" style="font-size: 9.5px; font-weight: 900; color: #334155; text-transform: uppercase; letter-spacing: 0.5px;">Authorized Signatory</div>
            </div>
          {{/if}}
        </div>
      </div>
    {{/if}}
      <!-- Footer Credit Bar -->
      <div style="margin-top: 20px; padding-top: 10px; border-top: 1px solid #E2E8F0; display: flex; justify-content: space-between; font-size: 8.5px; color: #94A3B8; font-weight: 500;">
        <span>Printed on: {{nowDateTime}}</span>
        <span>Developed by Eistiak Ahmed</span>
      </div>
    </div> <!-- end invoice-footer-stuck -->
  </div> <!-- end invoice-container -->
</body>
</html>
`;

export class PdfTemplateEngine {
  static compileInvoiceHtml(data: { invoice: any; business: any; client: any; template: any }): string {
    const template = Handlebars.compile(BASE_HTML_TEMPLATE);
    return template(data);
  }
}

