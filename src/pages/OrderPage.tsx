import React from 'react';
import './OrderPage.css';

const orders = [
  {
    id: '1',
    product: 'Lenovo K3 Note',
    color: 'Black',
    price: 9999,
    delivered: true,
    deliveredOn: 'Sep 16, 2015',
    image: '', // Placeholder for product image
  },
];

const OrderPage: React.FC = () => {
  return (
    <div className="order-page-container">
      <div className="order-filters">
        <h3>Filters</h3>
        <div className="filter-group">
          <div>ORDER STATUS</div>
          <label><input type="checkbox" /> On the way</label>
          <label><input type="checkbox" /> Delivered</label>
          <label><input type="checkbox" /> Cancelled</label>
          <label><input type="checkbox" /> Returned</label>
        </div>
        <div className="filter-group">
          <div>ORDER TIME</div>
          <label><input type="checkbox" /> Last 30 days</label>
          <label><input type="checkbox" /> 2024</label>
          <label><input type="checkbox" /> 2023</label>
          <label><input type="checkbox" /> Older</label>
        </div>
      </div>
      <div className="order-list-section">
        <div className="order-list-header">
          <input className="order-search" placeholder="Search your orders here" />
          <button className="order-search-btn">Search Orders</button>
        </div>
        <div className="order-list">
          {orders.length === 0 ? (
            <div className="no-orders">No More Results To Display</div>
          ) : (
            orders.map(order => (
              <div className="order-card" key={order.id}>
                <div className="order-img-placeholder" />
                <div className="order-details">
                  <div className="order-product">{order.product}</div>
                  <div className="order-color">Color: {order.color}</div>
                  <div className="order-price">₹{order.price.toLocaleString()}</div>
                  <div className="order-status">
                    <span className="delivered-dot" /> Delivered on {order.deliveredOn}
                  </div>
                  <div className="order-actions">
                    <a href="#" className="order-rate">Rate & Review Product</a>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderPage;
