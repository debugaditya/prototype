/* Demo data. Names and figures are invented for the prototype. */
window.IMX_DATA = {
  cities: {
    "Dallas": [48, 24], "Austin": [40, 52], "San Antonio": [30, 66], "Houston": [62, 58],
    "Galveston": [66, 72], "Beaumont": [80, 56], "Port Arthur": [84, 66], "Lake Charles": [90, 50]
  },
  roles: [
    { id: "corporate", label: "Corporate", org: "Meridian Logistics Group" },
    { id: "nonprofit", label: "Nonprofit", org: "Gulf Coast Relief" },
    { id: "government", label: "Government", org: "Harris County Emergency Mgmt" },
    { id: "supplier", label: "Supplier", org: "Lone Star Supply Co." },
    { id: "foundation", label: "Foundation", org: "Hope Harbor Foundation" },
    { id: "academia", label: "Academia", org: "Westfield University" },
    { id: "volunteer", label: "Volunteer", org: "Individual account" }
  ],
  categories: ["Water & Sanitation", "Food", "Medical", "Shelter", "Hygiene", "Equipment", "Transport", "Warehousing"],
  items: [
    { id: "N-1042", type: "need", mine: true, title: "Water purification tablets", cat: "Water & Sanitation", qty: 5000, unit: "tablets", urg: "critical", city: "Houston", by: "2026-12-20", vis: "public", org: "Gulf Coast Relief", status: "open", log: [{ t: "08:40", text: "Need posted" }] },
    { id: "N-1043", type: "need", mine: true, title: "Winter blankets", cat: "Shelter", qty: 800, unit: "units", urg: "high", city: "Beaumont", by: "2026-12-28", vis: "both", org: "Gulf Coast Relief", status: "matched", log: [{ t: "Yesterday", text: "AI match found 3 offers" }, { t: "Yesterday", text: "Need posted" }] },
    { id: "N-1044", type: "need", mine: true, title: "Infant formula", cat: "Food", qty: 300, unit: "cases", urg: "high", city: "Houston", by: "2026-12-16", vis: "public", org: "Gulf Coast Relief", status: "in_transit", ship: "SH-2201", reqTo: "O-4003", log: [{ t: "Today", text: "Shipment SH-2201 left Austin" }, { t: "2 days ago", text: "NutriBridge accepted" }] },
    { id: "N-1045", type: "need", mine: true, title: "First-aid kits", cat: "Medical", qty: 150, unit: "kits", urg: "medium", city: "Galveston", by: "2026-12-08", vis: "internal", org: "Gulf Coast Relief", status: "delivered", ship: "SH-2188", reqTo: "O-4004", log: [{ t: "Dec 8", text: "Delivered and confirmed" }] },
    { id: "N-2001", type: "need", mine: false, title: "Generators, 5 kW", cat: "Equipment", qty: 12, unit: "units", urg: "critical", city: "Lake Charles", by: "2026-12-18", vis: "public", org: "Calcasieu Parish Shelter Network", status: "open", log: [] },
    { id: "N-2002", type: "need", mine: false, title: "Hygiene kits", cat: "Hygiene", qty: 2000, unit: "kits", urg: "high", city: "Port Arthur", by: "2026-12-30", vis: "public", org: "Jefferson County Food Bank", status: "open", log: [] },
    { id: "N-2003", type: "need", mine: false, title: "Warehouse space, 5,000 sq ft", cat: "Warehousing", qty: 5000, unit: "sq ft", urg: "medium", city: "Dallas", by: "2027-01-10", vis: "public", org: "North Texas Relief Hub", status: "open", log: [] },
    { id: "N-2004", type: "need", mine: false, title: "Canned protein", cat: "Food", qty: 1200, unit: "cases", urg: "high", city: "San Antonio", by: "2026-12-22", vis: "public", org: "Bexar Community Pantry", status: "open", log: [] },
    { id: "O-3001", type: "offer", mine: true, title: "Bottled water, 24-packs", cat: "Water & Sanitation", qty: 60, unit: "pallets", urg: "medium", city: "Houston", by: "2027-01-31", vis: "public", org: "Gulf Coast Relief", status: "open", log: [{ t: "Today", text: "Offer listed from warehouse stock" }] },
    { id: "O-3002", type: "offer", mine: true, title: "Portable generators", cat: "Equipment", qty: 8, unit: "units", urg: "medium", city: "Houston", by: "2027-01-15", vis: "both", org: "Gulf Coast Relief", status: "matched", log: [{ t: "Yesterday", text: "AI match found 2 needs" }] },
    { id: "O-4001", type: "offer", mine: false, title: "Wool blankets", cat: "Shelter", qty: 1000, unit: "units", urg: "medium", city: "Austin", by: "2027-01-20", vis: "public", org: "Lone Star Textiles", status: "open", log: [] },
    { id: "O-4002", type: "offer", mine: false, title: "Water purification tablets", cat: "Water & Sanitation", qty: 8000, unit: "tablets", urg: "medium", city: "Dallas", by: "2027-02-01", vis: "public", org: "AquaSure Supply", status: "open", log: [] },
    { id: "O-4003", type: "offer", mine: false, title: "Infant formula", cat: "Food", qty: 500, unit: "cases", urg: "medium", city: "Austin", by: "2026-12-31", vis: "public", org: "NutriBridge", status: "open", log: [] },
    { id: "O-4004", type: "offer", mine: false, title: "First-aid kits", cat: "Medical", qty: 400, unit: "kits", urg: "medium", city: "San Antonio", by: "2027-03-01", vis: "public", org: "MedBridge Partners", status: "open", log: [] },
    { id: "O-4005", type: "offer", mine: false, title: "Hygiene kits", cat: "Hygiene", qty: 3000, unit: "kits", urg: "medium", city: "Dallas", by: "2027-01-31", vis: "public", org: "CleanStart Foundation", status: "open", log: [] },
    { id: "O-4006", type: "offer", mine: false, title: "Pallet storage", cat: "Warehousing", qty: 8000, unit: "sq ft", urg: "medium", city: "Dallas", by: "2027-06-30", vis: "public", org: "Trinity Storage", status: "open", log: [] },
    { id: "O-4007", type: "offer", mine: false, title: "Refrigerated truck, 2 trips", cat: "Transport", qty: 2, unit: "trips", urg: "medium", city: "Houston", by: "2027-01-15", vis: "public", org: "Bayou Cold Chain", status: "open", log: [] }
  ],
  ships: [
    { id: "SH-2201", item: "N-1044", ref: "REF-88213", fromOrg: "NutriBridge", toOrg: "Gulf Coast Relief", fromCity: "Austin", toCity: "Houston", progress: 0.62, status: "in_transit", hours: 4, driver: "Marcus T.", carrier: "Lone Star Freight", vis: "public",
      events: [{ t: "09:05", text: "Left Austin depot" }, { t: "08:30", text: "Pickup confirmed, 300 cases loaded" }, { t: "Yesterday", text: "Shipment planned" }] },
    { id: "SH-2188", item: "N-1045", ref: "REF-87644", fromOrg: "MedBridge Partners", toOrg: "Gulf Coast Relief", fromCity: "San Antonio", toCity: "Galveston", progress: 1, status: "delivered", hours: 5, driver: "Dana R.", carrier: "Gulf Express", vis: "internal",
      events: [{ t: "Dec 8", text: "Delivery confirmed by receiver" }, { t: "Dec 8", text: "Arrived Galveston" }, { t: "Dec 7", text: "Left San Antonio" }] }
  ],
  inv: [
    { sku: "WH-001", name: "Bottled water, 24-pack", cat: "Water & Sanitation", on: 420, cap: 600, res: 120, reorder: 150, unit: "cases" },
    { sku: "WH-002", name: "Wool blankets", cat: "Shelter", on: 90, cap: 500, res: 60, reorder: 200, unit: "units" },
    { sku: "WH-003", name: "Hygiene kits", cat: "Hygiene", on: 880, cap: 1000, res: 0, reorder: 300, unit: "kits" },
    { sku: "WH-004", name: "First-aid kits", cat: "Medical", on: 210, cap: 400, res: 40, reorder: 100, unit: "kits" },
    { sku: "WH-005", name: "Canned protein", cat: "Food", on: 35, cap: 800, res: 0, reorder: 120, unit: "cases" },
    { sku: "WH-006", name: "Portable generators", cat: "Equipment", on: 8, cap: 20, res: 0, reorder: 3, unit: "units" }
  ],
  suppliers: [
    { id: "S-1", name: "Lone Star Textiles", kind: "Manufacturer", city: "Austin", rating: 4.8, verified: true, cats: ["Shelter", "Hygiene"], stock: "Wool blankets, cots", resp: "2 h" },
    { id: "S-2", name: "AquaSure Supply", kind: "Distributor", city: "Dallas", rating: 4.6, verified: true, cats: ["Water & Sanitation"], stock: "Tablets, filters, tanks", resp: "4 h" },
    { id: "S-3", name: "NutriBridge", kind: "Distributor", city: "Austin", rating: 4.9, verified: true, cats: ["Food"], stock: "Infant formula, shelf-stable meals", resp: "1 h" },
    { id: "S-4", name: "MedBridge Partners", kind: "Distributor", city: "San Antonio", rating: 4.7, verified: true, cats: ["Medical"], stock: "First-aid kits, PPE", resp: "3 h" },
    { id: "S-5", name: "Bayou Cold Chain", kind: "Carrier", city: "Houston", rating: 4.4, verified: false, cats: ["Transport"], stock: "Refrigerated trucks", resp: "6 h" },
    { id: "S-6", name: "Trinity Storage", kind: "Warehouse", city: "Dallas", rating: 4.5, verified: true, cats: ["Warehousing"], stock: "Pallet storage, cross-dock", resp: "5 h" },
    { id: "S-7", name: "Gulf Power Rentals", kind: "Equipment", city: "Beaumont", rating: 4.3, verified: false, cats: ["Equipment"], stock: "Generators, light towers", resp: "2 h" }
  ],
  chats: [
    { id: "c-N-1043", ctx: "N-1043", title: "Winter blankets", partner: "Lone Star Textiles", unread: 1, msgs: [
      { me: true, text: "Can you hold 800 wool blankets until the 28th?", t: "Yesterday 16:10" },
      { me: false, text: "Yes, held. We can load Thursday if the pickup is booked.", t: "Yesterday 16:42" } ] },
    { id: "c-SH-2201", ctx: "SH-2201", title: "Shipment SH-2201", partner: "Marcus T., driver", unread: 0, msgs: [
      { me: false, text: "On I-10 past Columbus, about two hours out.", t: "10:48" } ] }
  ],
  alerts: [
    { id: "a1", text: "NutriBridge shipment SH-2201 is 62% of the way to Houston", route: "shipments/SH-2201", unread: true, t: "10:48" },
    { id: "a2", text: "Lone Star Textiles replied about N-1043", route: "item/N-1043", unread: true, t: "Yesterday" },
    { id: "a3", text: "Wool blankets stock is below the reorder level", route: "warehouse", unread: false, t: "Yesterday" }
  ],
  members: [
    { name: "Priya Nair", email: "priya@gulfcoastrelief.org", role: "Branch admin", status: "Active" },
    { name: "Tom Reyes", email: "tom@lonestartextiles.com", role: "Member", status: "Active" },
    { name: "Aisha Khan", email: "aisha@bayoucoldchain.com", role: "Member", status: "Pending" }
  ],
  intMsgs: [
    { who: "Priya", text: "First-aid kits for Galveston are confirmed. Receiver signed this morning.", t: "08:55" },
    { who: "Tom", text: "We can add 200 more blankets to the branch feed if someone covers the truck.", t: "09:20" }
  ],
  activity: [
    { t: "10:48", text: "Shipment SH-2201 passed Columbus", ctx: "SH-2201" },
    { t: "09:30", text: "Wool blankets stock fell below reorder level", ctx: "warehouse" },
    { t: "Yesterday", text: "AI match found 3 offers for Winter blankets", ctx: "N-1043" }
  ]
};
