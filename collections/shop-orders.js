import { accessAdmin } from "./access.js"

const text = (name, label, rest) => ({ name, label, type: "text", ...rest })
const row = (...fields) => ({ type: "row", fields })

const shopOrders = {
  slug: "shop-orders",
  labels: { singular: "Order", plural: "Orders" },
  access: accessAdmin,
  admin: {
    useAsTitle: "id",
    defaultColumns: ["id", "status", "total", "buyer.lastName", "createdAt"],
    group: "Shop",
  },
  defaultSort: "-createdAt",
  fields: [
    {
      name: "status",
      label: "Status",
      type: "select",
      required: true,
      defaultValue: "pending",
      index: true,
      options: [
        { value: "pending", label: "Awaiting online payment" },
        { value: "awaiting-transfer", label: "Awaiting bank transfer" },
        { value: "processing", label: "Paid, processing" },
        { value: "completed", label: "Completed" },
        { value: "cancelled", label: "Cancelled" },
        { value: "refunded", label: "Refunded" },
      ],
      admin: { position: "sidebar" },
    },
    {
      name: "buyer",
      label: "Buyer",
      type: "group",
      fields: [
        row(
          text("firstName", "First name", { required: true }),
          text("lastName", "Last name", { required: true })
        ),
        row(
          { name: "email", label: "Email", type: "email", required: true },
          text("phone", "Phone")
        ),
      ],
    },
    {
      name: "invoice",
      label: "Company invoice",
      type: "group",
      fields: [
        row(text("company", "Company name"), text("code", "Company code")),
        row(text("address", "Address"), text("vat", "VAT code")),
      ],
    },
    {
      name: "items",
      label: "Products",
      labels: { singular: "Product", plural: "Products" },
      type: "array",
      required: true,
      fields: [
        row(
          {
            name: "product",
            label: "Product",
            type: "relationship",
            relationTo: "shop-products",
          },
          // kept as they were when ordered: the product may change later
          text("title", "Title", { required: true })
        ),
        row(
          {
            name: "quantity",
            label: "Quantity",
            type: "number",
            required: true,
          },
          {
            name: "price",
            label: "Unit price, €",
            type: "number",
            required: true,
          }
        ),
        {
          name: "info",
          label: "Information from the buyer",
          labels: { singular: "Entry", plural: "Entries" },
          type: "array",
          fields: [
            text("title", "Name", { required: true }),
            { name: "value", label: "Value", type: "textarea" },
          ],
        },
      ],
    },
    {
      name: "shipping",
      label: "Shipping",
      type: "group",
      fields: [
        row(
          {
            name: "method",
            label: "Method",
            type: "select",
            required: true,
            options: [
              { value: "postLtTerminal", label: "LP EXPRESS parcel locker" },
              { value: "bus", label: "Bus parcel" },
              { value: "pickup", label: "Pickup in Klaipėda" },
              {
                value: "omniva",
                label: "Omniva parcel locker (no longer used)",
              },
            ],
          },
          { name: "price", label: "Price, €", type: "number", required: true }
        ),
        text("address", "Parcel locker or station"),
        row(text("city", "City"), text("postcode", "Postcode")),
      ],
    },
    {
      name: "payment",
      label: "Payment",
      type: "group",
      fields: [
        row(
          {
            name: "method",
            label: "Method",
            type: "select",
            required: true,
            options: [
              { value: "everypay", label: "EveryPay" },
              { value: "opay", label: "OPAY (no longer used)" },
              { value: "bank", label: "Bank transfer" },
              { value: "montonio", label: "Montonio (no longer used)" },
            ],
          },
          text("channel", "Bank (code)")
        ),
        row(text("transactionId", "Transaction no."), {
          name: "paidAt",
          label: "Paid at",
          type: "date",
          admin: { date: { pickerAppearance: "dayAndTime" } },
        }),
      ],
    },
    {
      name: "total",
      label: "Total, €",
      type: "number",
      required: true,
      admin: { position: "sidebar" },
    },
  ],
}

export default shopOrders
