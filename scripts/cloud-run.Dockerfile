FROM node:24-bookworm-slim@sha256:115c0283a4266dd3efe6c0cd3841738842d8fd66fb8b4fd2eebbaee2ff7d27b8
WORKDIR /srv
COPY package.json production.json server.mjs firestore.mjs ./
COPY drizzle/ drizzle/
COPY worker/ worker/
COPY public/ public/
USER node
CMD ["node", "server.mjs"]
