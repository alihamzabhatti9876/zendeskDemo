# Zendesk Demo App

This is a demo Zendesk Support sidebar app built with **React** and **Zendesk Garden** UI components.  
It demonstrates how to fetch ticket details from Zendesk, retrieve mock customer data from an external API (JSONPlaceholder), and auto-generate a draft reply based on tone selection.

---

## Features

The app displays the following in the Zendesk ticket sidebar:

- **Ticket Information** – Requester email, subject, and description.
- **Customer Information** – Name, company, city, and website (from mock API).
- **Recent Posts** – Last 3 posts by the customer (from mock API).
- **Draft Reply** – Generated reply text based on tone (Friendly or Concise) with options to regenerate, copy, and refresh data.

---

## Prerequisites

Before running this app, ensure you have:

1. **Node.js** – version **18+** (check with `node -v`)
2. **npm** – installed with Node.js (check with `npm -v`)
3. **Z-CLI** –   https://www.npmjs.com/package/@zendesk/zcli



## Installation 
1. npm install (will install packages)
2. npm run dev (will start server)
3. npm run build (create your build)

## Output
1. Zip your dist folder
2. Upload Zip file on admin/apps-integrations/apps/support-apps
3. Open /agent/tickets
4. You will see output on right sidebar of agentTicket pannel
## Screenshots

Ticket Sidebar:
![Ticket Sidebar](./assets/Output1.png)
![Ticket Sidebar](./assets/Output2.png)

Admin App Section:
![Customer Info](./assets/Output3.png)