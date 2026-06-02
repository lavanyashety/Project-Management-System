export default function ConfirmationModal({ isOpen, title, message, onConfirm, onCancel, confirmText = "OK", cancelText = "Cancel" }) {
  if (!isOpen) return null;

  const styles = {
    overlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999
    },
    modal: {
      background: 'white',
      borderRadius: '12px',
      padding: '24px',
      maxWidth: '400px',
      boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
      minWidth: '300px'
    },
    title: {
      fontSize: '14px',
      fontWeight: 600,
      color: '#6b7280',
      margin: '0 0 16px 0'
    },
    message: {
      fontSize: '16px',
      color: '#1f2937',
      margin: '0 0 24px 0',
      lineHeight: '1.5'
    },
    buttons: {
      display: 'flex',
      gap: '12px',
      justifyContent: 'flex-end'
    },
    cancelBtn: {
      background: 'rgba(107, 114, 128, 0.1)',
      border: '1px solid rgba(107, 114, 128, 0.3)',
      color: '#1f2937',
      fontWeight: 600,
      borderRadius: '8px',
      padding: '10px 16px',
      cursor: 'pointer',
      fontSize: '14px',
      transition: 'all 0.2s'
    },
    confirmBtn: {
      background: '#1f2937',
      border: 'none',
      color: 'white',
      fontWeight: 600,
      borderRadius: '8px',
      padding: '10px 16px',
      cursor: 'pointer',
      fontSize: '14px',
      transition: 'all 0.2s'
    }
  };

  return (
    <div style={styles.overlay} onClick={onCancel}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <p style={styles.title}>{title}</p>
        <p style={styles.message}>{message}</p>
        <div style={styles.buttons}>
          <button 
            style={styles.cancelBtn} 
            onClick={onCancel}
            onMouseEnter={(e) => e.target.style.background = 'rgba(107, 114, 128, 0.2)'}
            onMouseLeave={(e) => e.target.style.background = 'rgba(107, 114, 128, 0.1)'}
          >
            {cancelText}
          </button>
          <button 
            style={styles.confirmBtn} 
            onClick={onConfirm}
            onMouseEnter={(e) => e.target.style.background = '#0f172a'}
            onMouseLeave={(e) => e.target.style.background = '#1f2937'}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
