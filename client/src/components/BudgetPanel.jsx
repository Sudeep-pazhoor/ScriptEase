import { useState } from 'react';

const BudgetPanel = ({ project, onUpdateProject }) => {
  const [budgetItems, setBudgetItems] = useState(project?.budget || []);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newItem, setNewItem] = useState({
    name: '',
    category: 'cast',
    date: '',
    isRental: false,
    amount: 0,
    currency: '₹',
    notes: ''
  });

  const categories = [
    { id: 'cast', label: 'Cast', icon: '👥' },
    { id: 'crew', label: 'Crew', icon: '🎬' },
    { id: 'equipment', label: 'Equipment', icon: '📹' },
    { id: 'location', label: 'Location', icon: '📍' },
    { id: 'props', label: 'Props', icon: '🎭' },
    { id: 'costume', label: 'Costume', icon: '👗' },
    { id: 'makeup', label: 'Makeup', icon: '💄' },
    { id: 'transport', label: 'Transport', icon: '🚗' },
    { id: 'food', label: 'Food & Catering', icon: '🍽️' },
    { id: 'post', label: 'Post-Production', icon: '🎞️' },
    { id: 'misc', label: 'Miscellaneous', icon: '📦' }
  ];

  const addBudgetItem = () => {
    const updatedBudget = [...budgetItems, { ...newItem, id: Date.now() }];
    setBudgetItems(updatedBudget);
    onUpdateProject({ ...project, budget: updatedBudget });
    setNewItem({
      name: '',
      category: 'cast',
      date: '',
      isRental: false,
      amount: 0,
      currency: '₹',
      notes: ''
    });
    setShowAddModal(false);
  };

  const updateBudgetItem = (id, updates) => {
    const updatedBudget = budgetItems.map(item =>
      item.id === id ? { ...item, ...updates } : item
    );
    setBudgetItems(updatedBudget);
    onUpdateProject({ ...project, budget: updatedBudget });
  };

  const deleteBudgetItem = (id) => {
    if (window.confirm('Are you sure you want to delete this budget item?')) {
      const updatedBudget = budgetItems.filter(item => item.id !== id);
      setBudgetItems(updatedBudget);
      onUpdateProject({ ...project, budget: updatedBudget });
    }
  };

  const getTotalBudget = () => {
    return budgetItems.reduce((total, item) => total + (parseFloat(item.amount) || 0), 0);
  };

  const getBudgetByCategory = () => {
    const categoryTotals = {};
    categories.forEach(cat => {
      categoryTotals[cat.id] = budgetItems
        .filter(item => item.category === cat.id)
        .reduce((total, item) => total + (parseFloat(item.amount) || 0), 0);
    });
    return categoryTotals;
  };

  const getCategoryIcon = (categoryId) => {
    return categories.find(cat => cat.id === categoryId)?.icon || '📦';
  };

  const getCategoryLabel = (categoryId) => {
    return categories.find(cat => cat.id === categoryId)?.label || 'Unknown';
  };

  return (
    <div className="budget-panel" style={{ padding: '24px', height: '100%', overflow: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2>Budget Management</h2>
        <button 
          className="btn btn-primary"
          onClick={() => setShowAddModal(true)}
        >
          + Add Budget Item
        </button>
      </div>

      {/* Budget Summary */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
        gap: '16px',
        marginBottom: '32px'
      }}>
        <div style={{ 
          background: 'var(--bg-primary)', 
          padding: '20px', 
          borderRadius: '8px',
          textAlign: 'center',
          border: '2px solid var(--bg-accent)',
          boxShadow: '0 4px 12px var(--shadow-medium)'
        }}>
          <div style={{ fontSize: '28px', fontWeight: '700', color: 'var(--bg-accent)' }}>
            ₹{getTotalBudget().toLocaleString()}
          </div>
          <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
            Total Budget
          </div>
        </div>
        
        <div style={{ 
          background: 'var(--bg-primary)', 
          padding: '20px', 
          borderRadius: '8px',
          textAlign: 'center',
          border: '1px solid var(--border-primary)'
        }}>
          <div style={{ fontSize: '24px', fontWeight: '700', color: '#28a745' }}>
            {budgetItems.length}
          </div>
          <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
            Budget Items
          </div>
        </div>
        
        <div style={{ 
          background: 'var(--bg-primary)', 
          padding: '20px', 
          borderRadius: '8px',
          textAlign: 'center',
          border: '1px solid var(--border-primary)'
        }}>
          <div style={{ fontSize: '24px', fontWeight: '700', color: '#ffc107' }}>
            {budgetItems.filter(item => item.isRental).length}
          </div>
          <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
            Rental Items
          </div>
        </div>
      </div>

      {/* Category Breakdown */}
      <div style={{ marginBottom: '32px' }}>
        <h3 style={{ marginBottom: '16px' }}>Budget by Category</h3>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', 
          gap: '12px'
        }}>
          {Object.entries(getBudgetByCategory()).map(([categoryId, amount]) => (
            amount > 0 && (
              <div key={categoryId} style={{
                background: 'var(--bg-secondary)',
                padding: '12px',
                borderRadius: '6px',
                textAlign: 'center',
                border: '1px solid var(--border-primary)'
              }}>
                <div style={{ fontSize: '18px', marginBottom: '4px' }}>
                  {getCategoryIcon(categoryId)}
                </div>
                <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)' }}>
                  ₹{amount.toLocaleString()}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                  {getCategoryLabel(categoryId)}
                </div>
              </div>
            )
          ))}
        </div>
      </div>

      {/* Budget Table */}
      <div style={{ 
        background: 'var(--bg-primary)', 
        borderRadius: '8px', 
        overflow: 'hidden',
        boxShadow: '0 2px 8px var(--shadow-light)'
      }}>
        {/* Table Header */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: '200px 120px 120px 100px 120px 80px 60px',
          gap: '1px',
          background: 'var(--bg-accent)',
          color: 'var(--text-accent)',
          fontWeight: '600',
          fontSize: '12px'
        }}>
          <div style={{ padding: '12px 8px' }}>Item / Name</div>
          <div style={{ padding: '12px 8px' }}>Category</div>
          <div style={{ padding: '12px 8px' }}>Date</div>
          <div style={{ padding: '12px 8px' }}>Type</div>
          <div style={{ padding: '12px 8px' }}>Amount</div>
          <div style={{ padding: '12px 8px' }}>Notes</div>
          <div style={{ padding: '12px 8px' }}>Actions</div>
        </div>

        {/* Table Body */}
        {budgetItems.length === 0 ? (
          <div style={{ 
            padding: '40px', 
            textAlign: 'center', 
            color: 'var(--text-secondary)',
            background: 'var(--bg-primary)'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>💰</div>
            <h3>No budget items yet</h3>
            <p>Add your first budget item to start tracking expenses.</p>
          </div>
        ) : (
          budgetItems.map((item, index) => (
            <div 
              key={item.id}
              style={{ 
                display: 'grid', 
                gridTemplateColumns: '200px 120px 120px 100px 120px 80px 60px',
                gap: '1px',
                background: index % 2 === 0 ? 'var(--bg-primary)' : 'var(--bg-secondary)',
                fontSize: '12px',
                borderBottom: '1px solid var(--border-primary)'
              }}
            >
              <div style={{ padding: '12px 8px' }}>
                <input
                  type="text"
                  value={item.name}
                  onChange={(e) => updateBudgetItem(item.id, { name: e.target.value })}
                  className="form-input"
                  style={{ fontSize: '11px', padding: '4px' }}
                  placeholder="Item name"
                />
              </div>
              <div style={{ padding: '12px 8px' }}>
                <select
                  value={item.category}
                  onChange={(e) => updateBudgetItem(item.id, { category: e.target.value })}
                  className="form-select"
                  style={{ fontSize: '10px', padding: '4px' }}
                >
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.label}</option>
                  ))}
                </select>
              </div>
              <div style={{ padding: '12px 8px' }}>
                <input
                  type="date"
                  value={item.date}
                  onChange={(e) => updateBudgetItem(item.id, { date: e.target.value })}
                  className="form-input"
                  style={{ fontSize: '10px', padding: '4px' }}
                />
              </div>
              <div style={{ padding: '12px 8px' }}>
                <select
                  value={item.isRental ? 'rental' : 'purchase'}
                  onChange={(e) => updateBudgetItem(item.id, { isRental: e.target.value === 'rental' })}
                  className="form-select"
                  style={{ fontSize: '10px', padding: '4px' }}
                >
                  <option value="purchase">Purchase</option>
                  <option value="rental">Rental</option>
                </select>
              </div>
              <div style={{ padding: '12px 8px' }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ marginRight: '4px' }}>₹</span>
                  <input
                    type="number"
                    value={item.amount}
                    onChange={(e) => updateBudgetItem(item.id, { amount: parseFloat(e.target.value) || 0 })}
                    className="form-input"
                    style={{ fontSize: '11px', padding: '4px', width: '80px' }}
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>
              <div style={{ padding: '12px 8px' }}>
                <input
                  type="text"
                  value={item.notes || ''}
                  onChange={(e) => updateBudgetItem(item.id, { notes: e.target.value })}
                  className="form-input"
                  style={{ fontSize: '10px', padding: '4px' }}
                  placeholder="Notes"
                />
              </div>
              <div style={{ padding: '12px 8px', textAlign: 'center' }}>
                <button
                  onClick={() => deleteBudgetItem(item.id)}
                  className="btn btn-ghost btn-sm"
                  style={{ color: '#dc3545', padding: '2px 6px' }}
                  title="Delete"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Total Summary */}
      <div style={{
        marginTop: '24px',
        padding: '20px',
        background: 'var(--bg-accent)',
        color: 'var(--text-accent)',
        borderRadius: '8px',
        textAlign: 'center'
      }}>
        <div style={{ fontSize: '18px', fontWeight: '600' }}>
          Total Project Budget: ₹{getTotalBudget().toLocaleString()}
        </div>
        <div style={{ fontSize: '12px', marginTop: '4px', opacity: 0.9 }}>
          {budgetItems.filter(item => item.isRental).length} rental items • {budgetItems.filter(item => !item.isRental).length} purchases
        </div>
      </div>

      {/* Add Budget Item Modal */}
      {showAddModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'var(--bg-primary)',
            padding: '24px',
            borderRadius: '8px',
            width: '500px',
            maxWidth: '90vw',
            maxHeight: '80vh',
            overflowY: 'auto'
          }}>
            <h3 style={{ marginBottom: '20px' }}>Add Budget Item</h3>
            
            <div className="form-group">
              <label className="form-label">Item Name</label>
              <input
                type="text"
                className="form-input"
                value={newItem.name}
                onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                placeholder="e.g., Camera rental, Actor payment"
              />
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  className="form-select"
                  value={newItem.category}
                  onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                >
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.icon} {cat.label}</option>
                  ))}
                </select>
              </div>
              
              <div className="form-group">
                <label className="form-label">Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={newItem.date}
                  onChange={(e) => setNewItem({ ...newItem, date: e.target.value })}
                />
              </div>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Type</label>
                <select
                  className="form-select"
                  value={newItem.isRental ? 'rental' : 'purchase'}
                  onChange={(e) => setNewItem({ ...newItem, isRental: e.target.value === 'rental' })}
                >
                  <option value="purchase">Purchase</option>
                  <option value="rental">Rental</option>
                </select>
              </div>
              
              <div className="form-group">
                <label className="form-label">Amount (₹)</label>
                <input
                  type="number"
                  className="form-input"
                  value={newItem.amount}
                  onChange={(e) => setNewItem({ ...newItem, amount: parseFloat(e.target.value) || 0 })}
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                />
              </div>
            </div>
            
            <div className="form-group">
              <label className="form-label">Notes</label>
              <textarea
                className="form-input form-textarea"
                value={newItem.notes}
                onChange={(e) => setNewItem({ ...newItem, notes: e.target.value })}
                placeholder="Additional notes or details"
                rows="3"
              />
            </div>
            
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '20px' }}>
              <button 
                className="btn btn-secondary"
                onClick={() => setShowAddModal(false)}
              >
                Cancel
              </button>
              <button 
                className="btn btn-primary"
                onClick={addBudgetItem}
                disabled={!newItem.name || newItem.amount <= 0}
              >
                Add Item
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BudgetPanel;