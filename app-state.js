/**
 * Arnifi Internal Ops Platform — Central State Store
 * --------------------------------------------------------------------------
 * Vanilla JavaScript state container with localStorage persistence and a
 * minimal pub/sub layer. Loaded on every screen via <script src="app-state.js">.
 *
 * Load order (per screen):
 *   1. demo-data.js       (defines window.seedDemoData)
 *   2. app-state.js       (this file — auto-hydrates on init)
 *   3. interactivity.js   (Layer 1 handlers, uses appState)
 *   4. flows.js           (Layer 2 workflows, uses appState)
 *   5. journey-engine.js  (Layer 3 overlay)
 *   6. journeys.js        (data definitions for journeys)
 *   7. <persona-shell>.js (mounts sidebar/topbar)
 *   8. inline init script
 *
 * After app-state.js runs:
 *   - window.appState exists
 *   - State is hydrated from localStorage if a saved copy exists
 *   - Otherwise seeded from window.seedDemoData() (if available)
 *   - Every mutation via .set/.update/.add/.remove triggers a debounced
 *     localStorage write and notifies subscribers on the affected key
 *
 * Storage key: 'arnifi-ops-state'
 * Schema version: 1 (bumped if shape changes — old saved states are discarded)
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'arnifi-ops-state';
  const SCHEMA_VERSION = 1;
  const PERSIST_DEBOUNCE_MS = 120;

  // ---------------------------------------------------------------------------
  // Default empty state (shape contract — every key listed here is guaranteed
  // to exist after init, so consumers can safely iterate without null checks).
  // ---------------------------------------------------------------------------
  function emptyState() {
    return {
      __version: SCHEMA_VERSION,

      // Catalog entities (Service Ops Manager)
      vendors: [],
      vendorItems: [],
      services: [],
      serviceCompositions: [],
      stageTemplates: [],

      // Operational entities
      clients: [],
      staff: [],
      leads: [],
      salesOrders: [],
      subOrders: [],
      stages: [],

      // Finance
      invoices: [],
      proformaInvoices: [],
      cashCollections: [],

      // Cross-cutting
      escalations: [],
      handoffIssues: [],
      notifications: [],

      // Visa
      visaOrders: [],
      passports: [],

      // Session
      currentUser: {
        name: 'Ripon Islam',
        role: 'Operations Executive',
        persona: 'ops-exec',
        avatar: 'RI'
      },

      // Journey state (Layer 3)
      activeJourney: null,
      activeStep: 0,
      journeyFeedback: [],
      generalFeedback: [],

      // UI state — per-screen filter values, expand/collapse, etc.
      filters: {},
      expandedGroups: {}
    };
  }

  // ---------------------------------------------------------------------------
  // Pub/sub — subscribers per top-level key. Wildcard '*' fires on any change.
  // ---------------------------------------------------------------------------
  const subscribers = new Map(); // key:string -> Set<callback>

  function notify(key, value) {
    const subs = subscribers.get(key);
    if (subs) {
      subs.forEach(cb => {
        try { cb(value, key); } catch (e) { console.error('[appState] subscriber error:', e); }
      });
    }
    const wildcard = subscribers.get('*');
    if (wildcard) {
      wildcard.forEach(cb => {
        try { cb(value, key); } catch (e) { console.error('[appState] wildcard subscriber error:', e); }
      });
    }
  }

  // ---------------------------------------------------------------------------
  // Persistence — writes are debounced to coalesce rapid sequences of mutations.
  // ---------------------------------------------------------------------------
  let persistTimer = null;

  function persistNow() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error('[appState] failed to persist state:', e);
      // Most likely localStorage is full or disabled (private mode). Surface
      // it to the user via a toast if interactivity.js is loaded.
      if (typeof window.showToast === 'function') {
        window.showToast('State could not be saved (localStorage unavailable)', 'error');
      }
    }
  }

  function schedulePersist() {
    if (persistTimer) clearTimeout(persistTimer);
    persistTimer = setTimeout(persistNow, PERSIST_DEBOUNCE_MS);
  }

  function loadFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed.__version !== SCHEMA_VERSION) {
        console.warn(
          `[appState] schema version mismatch (saved=${parsed.__version}, expected=${SCHEMA_VERSION}). Discarding saved state.`
        );
        return null;
      }
      return parsed;
    } catch (e) {
      console.error('[appState] failed to load state from storage:', e);
      return null;
    }
  }

  // ---------------------------------------------------------------------------
  // The store
  // ---------------------------------------------------------------------------
  let state = emptyState();

  const api = {
    /**
     * Read a state slice. Returns the live reference — DO NOT mutate the
     * returned value directly; use .set / .update / .add / .remove instead.
     * Calling .get() with no args returns the entire state object.
     */
    get(key) {
      if (key === undefined) return state;
      return state[key];
    },

    /**
     * Replace a top-level key with a new value.
     */
    set(key, value) {
      state[key] = value;
      schedulePersist();
      notify(key, value);
    },

    /**
     * Apply an updater function to a key. The updater receives the current
     * value and returns the new one (or mutates it in place + returns it).
     */
    update(key, updater) {
      const next = updater(state[key]);
      state[key] = next;
      schedulePersist();
      notify(key, next);
    },

    /**
     * Push an item into a collection array. Throws if the key is not an array.
     */
    add(collection, item) {
      if (!Array.isArray(state[collection])) {
        throw new Error(`appState.add: '${collection}' is not an array`);
      }
      state[collection].push(item);
      schedulePersist();
      notify(collection, state[collection]);
      return item;
    },

    /**
     * Soft-delete an item by id (sets a deletedAt ISO timestamp). The item
     * stays in the array — consumers must filter by !item.deletedAt to hide.
     * Returns true if the item was found, false otherwise.
     */
    remove(collection, id) {
      if (!Array.isArray(state[collection])) {
        throw new Error(`appState.remove: '${collection}' is not an array`);
      }
      const item = state[collection].find(it => it.id === id);
      if (!item) return false;
      item.deletedAt = new Date().toISOString();
      schedulePersist();
      notify(collection, state[collection]);
      return true;
    },

    /**
     * Permanently delete an item by id (hard delete, no recovery). Use with
     * care — most operations should use .remove() instead.
     */
    purge(collection, id) {
      if (!Array.isArray(state[collection])) {
        throw new Error(`appState.purge: '${collection}' is not an array`);
      }
      const before = state[collection].length;
      state[collection] = state[collection].filter(it => it.id !== id);
      const removed = before !== state[collection].length;
      if (removed) {
        schedulePersist();
        notify(collection, state[collection]);
      }
      return removed;
    },

    /**
     * Subscribe to changes on a top-level key. Returns an unsubscribe function.
     * Pass '*' to be notified of any change (callback receives value, key).
     */
    subscribe(key, callback) {
      if (typeof callback !== 'function') {
        throw new Error('appState.subscribe: callback must be a function');
      }
      if (!subscribers.has(key)) subscribers.set(key, new Set());
      subscribers.get(key).add(callback);
      return function unsubscribe() {
        const set = subscribers.get(key);
        if (set) set.delete(callback);
      };
    },

    /**
     * Wipe localStorage and reseed from window.seedDemoData (if available).
     * Notifies subscribers on every top-level key.
     */
    reset() {
      localStorage.removeItem(STORAGE_KEY);
      state = emptyState();
      if (typeof window.seedDemoData === 'function') {
        window.seedDemoData(state);
      }
      persistNow();
      Object.keys(state).forEach(k => notify(k, state[k]));
    },

    /**
     * Force a synchronous write to localStorage (bypasses the debounce).
     */
    persist() {
      if (persistTimer) { clearTimeout(persistTimer); persistTimer = null; }
      persistNow();
    },

    /**
     * Re-hydrate from localStorage. Useful if another tab modified state
     * (combined with a 'storage' event listener — see the example below).
     */
    load() {
      const loaded = loadFromStorage();
      if (loaded) {
        state = loaded;
        Object.keys(state).forEach(k => notify(k, state[k]));
        return true;
      }
      return false;
    },

    /**
     * Generate the next id for a given prefix (e.g., 'SO-', 'INV-', 'lead_').
     * Scans every array slice for ids that start with the prefix, finds the
     * highest numeric suffix, and returns prefix + (max + 1) padded to padTo.
     */
    nextId(prefix, padTo = 5) {
      let max = 0;
      Object.values(state).forEach(slice => {
        if (Array.isArray(slice)) {
          slice.forEach(item => {
            if (item && typeof item.id === 'string' && item.id.startsWith(prefix)) {
              const tail = item.id.slice(prefix.length).replace(/[^0-9]/g, '');
              const n = parseInt(tail, 10);
              if (!isNaN(n) && n > max) max = n;
            }
          });
        }
      });
      return prefix + String(max + 1).padStart(padTo, '0');
    },

    /**
     * Look up an item by id across a known collection. Returns undefined if
     * not found or soft-deleted (pass includeDeleted=true to include those).
     */
    findById(collection, id, includeDeleted = false) {
      if (!Array.isArray(state[collection])) return undefined;
      const found = state[collection].find(it => it.id === id);
      if (!found) return undefined;
      if (!includeDeleted && found.deletedAt) return undefined;
      return found;
    },

    /**
     * Debug helper — pretty-print collection counts to the console.
     */
    dump() {
      console.group('[appState] dump');
      Object.keys(state).forEach(k => {
        const v = state[k];
        if (Array.isArray(v)) {
          const live = v.filter(it => !it.deletedAt).length;
          console.log(`  ${k}: ${live} live (${v.length} total)`);
        } else if (typeof v === 'object' && v !== null) {
          console.log(`  ${k}:`, v);
        } else {
          console.log(`  ${k}: ${v}`);
        }
      });
      console.groupEnd();
      return state;
    },

    /**
     * Approximate localStorage footprint in kilobytes (UTF-16 chars × 2).
     */
    storageBytes() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY) || '';
        return raw.length * 2;
      } catch (e) {
        return 0;
      }
    },

    SCHEMA_VERSION
  };

  // ---------------------------------------------------------------------------
  // Init — load from storage if present, else seed from demo-data.js.
  // ---------------------------------------------------------------------------
  function init() {
    const loaded = loadFromStorage();
    if (loaded) {
      state = loaded;
      // Normalize: if a key was added in a newer build but the saved state is
      // missing it, backfill from emptyState so consumers don't crash.
      const empty = emptyState();
      Object.keys(empty).forEach(k => {
        if (!(k in state)) state[k] = empty[k];
      });
    } else {
      state = emptyState();
      if (typeof window.seedDemoData === 'function') {
        window.seedDemoData(state);
        persistNow();
      }
    }
  }

  // Cross-tab sync: if another tab writes to localStorage, re-hydrate quietly.
  window.addEventListener('storage', function (e) {
    if (e.key === STORAGE_KEY && e.newValue) {
      try {
        const next = JSON.parse(e.newValue);
        if (next && next.__version === SCHEMA_VERSION) {
          state = next;
          Object.keys(state).forEach(k => notify(k, state[k]));
        }
      } catch (err) {
        console.warn('[appState] cross-tab sync failed:', err);
      }
    }
  });

  init();

  // Expose
  window.appState = api;
})();
