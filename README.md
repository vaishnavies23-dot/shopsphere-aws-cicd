# ShopSphere – AWS CI/CD Shopping Cart

React 19 + TypeScript + Vite frontend, Node.js 22 + Express + Prisma backend, MySQL (Amazon RDS),
Docker, Amazon ECR, Amazon ECS Fargate, Application Load Balancer, Secrets Manager, CloudWatch,
GitHub Actions CI/CD, S3 (+ optional CloudFront).

```
shopsphere-aws-cicd/
├── server/                     Express API (port 5000)
│   ├── prisma/schema.prisma    6 tables: User, Product, Cart, CartItem, Order, OrderItem
│   ├── prisma/migrations/      initial tables + 4 sample products (run automatically on start)
│   ├── src/app.ts              all API routes
│   ├── src/server.ts           starts the server
│   ├── src/middleware/auth.ts  JWT check
│   ├── tests/health.test.ts    Jest tests run by CI
│   └── Dockerfile
├── client/                     React app (src/App.tsx, src/services/api.ts)
├── infrastructure/task-definition.json   ECS task definition (fill ACCOUNT_ID and SECRET_ARN)
└── .github/workflows/          backend.yml and frontend.yml
```

## API

| Method | Path | Login needed |
| --- | --- | --- |
| GET | /api/health | no |
| GET | /api/version | no |
| POST | /api/auth/register | no |
| POST | /api/auth/login | no |
| GET | /api/products?search=name | no |
| GET | /api/products/:id | no |
| POST | /api/products | ADMIN |
| POST / GET | /api/cart | yes |
| DELETE | /api/cart/:id | yes |
| POST / GET | /api/orders | yes |

## Push to GitHub (first time)

1. Create an empty repo named `shopsphere-aws-cicd` on github.com (no README).
2. In this folder:

```bash
git init
git add .
git commit -m "ShopSphere initial code"
git branch -M main
git remote add origin https://github.com/<YOUR_GITHUB_USER>/shopsphere-aws-cicd.git
git push -u origin main
```

The workflows will fail until the AWS side and the repo variables exist. That is expected.

## Before the first deploy, fill these in

- `infrastructure/task-definition.json`: replace `ACCOUNT_ID` (3 places) and `SECRET_ARN`
  (3 places, the full ARN of `shopsphere/prod`, e.g. `arn:aws:secretsmanager:ap-south-1:123456789012:secret:shopsphere/prod-AbC123`).
- GitHub repo → Settings → Secrets and variables → Actions → **Variables**:
  - `AWS_ROLE_ARN` = `arn:aws:iam::<ACCOUNT_ID>:role/shopsphere-github-actions-role`
  - `FRONTEND_BUCKET` = your S3 bucket name
  - `VITE_API_URL` = `http://<ALB_DNS_NAME>/api` (fast track) or `/api` (with CloudFront)
  - `DISTRIBUTION_ID` = only if you use CloudFront

## Run locally (optional)

Needs a local MySQL. Copy `server/.env.example` to `server/.env` and set `DATABASE_URL`.

```bash
cd server && npm ci && npx prisma migrate deploy && npm run dev
cd client && npm ci && npm run dev     # http://localhost:5173, /api is proxied to port 5000
```

You do not need a local MySQL to deploy: the migrations are already in the repo and the container
runs `prisma migrate deploy` against RDS when it starts.

## Make yourself admin (optional)

Register normally, then run on the database:
`UPDATE User SET role = 'ADMIN' WHERE email = 'you@example.com';`
