import React from 'react';

interface ReceiptProps {
  saleData: any;
}

export const Receipt = React.forwardRef<HTMLDivElement, ReceiptProps>(({ saleData }, ref) => {
  if (!saleData) return null;

  // We define a standard style object to avoid "lab()" color errors
  const safeStyle: React.CSSProperties = {
    backgroundColor: '#ffffff',
    color: '#000000',
    display: 'flex',
    flexDirection: 'column',
    padding: '20px',
    width: '100%',
    maxWidth: '80mm',
    fontFamily: 'monospace',
  };

  return (
    <div 
      ref={ref} 
      id="receipt-content" 
      style={safeStyle}
      className="mx-auto border shadow-sm"
    >
      {/* Header */}
      <div className="text-center mb-4 pb-2" style={{ borderBottom: '1px dashed #ccc' }}>
        {saleData.company?.logo && (
          <img 
            src={saleData.company.logo} 
            alt="logo" 
            crossOrigin="anonymous" 
            className="h-10 mx-auto mb-2 object-contain" 
          />
        )}
        <h2 style={{ fontSize: '18px', fontWeight: '900', margin: '0' }}>{saleData.company?.name}</h2>
        <p style={{ margin: '2px 0' }}>{saleData.company?.address}</p>
        <p style={{ margin: '2px 0' }}>Tel: {saleData.company?.contact}</p> 
      </div>

      {/* Details */}
      <div className="mb-4" style={{ fontSize: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Receipt:</span> <span style={{ fontWeight: 'bold' }}>{saleData.receiptNumber}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Date:</span> <span>{new Date(saleData.date).toLocaleString()}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Cashier:</span> <span>{saleData.cashierName}</span>
        </div>
      </div>

      {/* Table */}
      <table style={{ width: '100%', marginBottom: '16px', borderBottom: '1px dashed #ccc', fontSize: '12px' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid #eee', textAlign: 'left' }}>
            <th style={{ padding: '4px 0' }}>Item</th>
            <th style={{ textAlign: 'center' }}>Qty</th>
            <th style={{ textAlign: 'right' }}>Total</th>
          </tr>
        </thead>
        <tbody>
          {saleData.items?.map((item: any, idx: number) => (
            <tr key={idx}>
              <td style={{ padding: '4px 0', textTransform: 'uppercase' }}>{item.productName}</td>
              <td style={{ textAlign: 'center' }}>{item.quantity}</td>
              <td style={{ textAlign: 'right' }}>${Number(item.totalItemPrice).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div style={{ fontSize: '12px', borderBottom: '1px dashed #ccc', paddingBottom: '8px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Subtotal:</span> <span>${Number(saleData.subtotal).toFixed(2)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#dc2626' }}>
            <span>Discount:</span> <span>-${Number(saleData.discount).toFixed(2)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Tax:</span> <span>${Number(saleData.tax).toFixed(2)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '900', fontSize: '14px', borderTop: '1px solid #000', marginTop: '4px', paddingTop: '4px' }}>
          <span>TOTAL:</span> <span>${Number(saleData.grandTotal).toFixed(2)}</span>
        </div>
      </div>

      <div style={{ textAlign: 'center', fontStyle: 'italic', marginTop: '16px', fontSize: '10px' }}>
        Thank you for shopping at {saleData.company?.name}!
      </div>
    </div>
  );
});

Receipt.displayName = "Receipt";