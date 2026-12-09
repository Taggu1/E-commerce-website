/* api.js - SHARED. Every fetch call to the Phase 2 backend lives here.
   Load on EVERY page with `defer`, BEFORE common.js.
   Exposes window.API. No product data is written in this file: it all comes from the API. */
(function () {
  'use strict';

  /* Where is the API? Decided once, on the first call:
       - pages served by the Express server (http://localhost:5000) -> same origin, /api
       - pages opened with VS Code Live Server or as a file:// -> http://localhost:5000/api
     One probe of /api/health decides it, so every page works either way. */
  const LOCAL_API = 'http://localhost:5000/api';
  let base = null;
  let basePromise = null;

  function ensureBase() {
    if (base) return Promise.resolve(base);
    if (!basePromise) {
      basePromise = (async function () {
        if (location.protocol !== 'file:') {
          try {
            const probe = await fetch('/api/health');
            if (probe.ok) return (base = '/api');
          } catch (networkError) {
            /* not served by Express: fall through to the local API */
          }
        }
        return (base = LOCAL_API);
      })();
    }
    return basePromise;
  }

  function buildQuery(params) {
    if (!params) return '';
    const qs = new URLSearchParams();
    Object.keys(params).forEach(function (key) {
      const value = params[key];
      if (value === undefined || value === null || value === '') return;
      qs.set(key, value);
    });
    const s = qs.toString();
    return s ? '?' + s : '';
  }

  async function request(path, options) {
    const opts = Object.assign({ headers: { 'Content-Type': 'application/json' } }, options || {});
    const where = await ensureBase();
    let res;
    try {
      res = await fetch(where + path, opts);
    } catch (networkError) {
      throw new Error('Could not reach the API at ' + where + '. Is the backend running (npm run dev)?');
    }

    const data = await res.json().catch(function () { return null; });
    if (!res.ok) {
      const err = new Error((data && (data.error || data.message)) || 'Request failed (' + res.status + ')');
      err.status = res.status;
      err.errors = data && data.errors;
      throw err;
    }
    return data;
  }

  /* Mongo gives every document an _id; the pages use `id` everywhere. */
  function withId(doc) {
    return Object.assign({}, doc, { id: String(doc._id) });
  }

  const API = {
    /* ---- products (main collection) ---- */
    getProducts: function (params) {
      return request('/products' + buildQuery(params)).then(function (data) {
        return { count: data.count, products: (data.products || []).map(withId) };
      });
    },
    getProduct: function (id) {
      return request('/products/' + encodeURIComponent(id)).then(function (data) {
        return withId(data.product);
      });
    },
    createProduct: function (product) {
      return request('/products', { method: 'POST', body: JSON.stringify(product) });
    },
    updateProduct: function (id, changes) {
      return request('/products/' + encodeURIComponent(id), { method: 'PUT', body: JSON.stringify(changes) });
    },
    deleteProduct: function (id) {
      return request('/products/' + encodeURIComponent(id), { method: 'DELETE' });
    },
    getCategories: function () {
      return request('/categories').then(function (data) { return data.categories || []; });
    },

    /* ---- orders (second collection, created by the visitor) ---- */
    getOrders: function (params) {
      return request('/orders' + buildQuery(params)).then(function (data) {
        return { count: data.count, orders: (data.orders || []).map(withId) };
      });
    },
    createOrder: function (order) {
      return request('/orders', { method: 'POST', body: JSON.stringify(order) }).then(function (data) {
        return data.order;
      });
    },

    health: function () {
      return request('/health');
    },
  };

  window.API = API;
})();
