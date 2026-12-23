# ShopSphere – AWS CI/CD Shopping Cart

React 19 + TypeScript + Vite frontend, Node.js 22 + Express + Prisma backend, MySQL (Amazon RDS),
Docker, Amazon ECR, Amazon ECS Fargate, Application Load Balancer, Secrets Manager, CloudWatch,
GitHub Actions CI/CD, S3 (+ optional CloudFront).

```
shopsphere-aws-cicd/
├── server/                          Express API (port 5000)
│   ├── prisma/schema.prisma         6 tables: User, Product, Cart, CartItem, Order, OrderItem
│   ├── prisma/migrations/           initial tables + 4 sample products (run automatically on start)
│   ├── src/
│   │   ├── config/database.ts       database connection
│   │   ├── middleware/auth.ts       JWT check and admin check
│   │   ├── routes/
│   │   │   ├── auth.routes.ts       register, login
│   │   │   ├── product.routes.ts    list, search, view, admin add/edit/delete
│   │   │   ├── cart.routes.ts       add, view, change quantity, remove
│   │   │   └── order.routes.ts      checkout, order history
│   │   ├── app.ts                   connects the routes, plus health check and version
│   │   └── server.ts                starts the server
│   ├── tests/                       Jest tests run by CI
│   └── Dockerfile
├── client/                          React app
│   ├── src/
│   │   ├── components/              small reusable parts: Navbar, ProductCard, ProductForm, ...
│   │   ├── pages/                   one file per page: Products, Login, Cart, Orders, Admin, ...
│   │   ├── services/api.ts          sends requests to the API with the login token
│   │   ├── store/useShop.ts         shared data (products, cart, login) and the functions that change it
│   │   └── App.tsx                  shows the page that is open
│   └── Dockerfile                   optional, AWS uses S3 for the website
├── infrastructure/
│   ├── task-definition.json         ECS task definition
│   └── iam-policies/                IAM permissions for ECS and GitHub Actions
└── .github/workflows/               backend.yml and frontend.yml (CI/CD)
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
| PUT | /api/products/:id | ADMIN |
| DELETE | /api/products/:id | ADMIN |
| POST / GET | /api/cart | yes |
| PUT | /api/cart/:id | yes (change quantity) |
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

## IAM policies

The files in `infrastructure/iam-policies/`:

| File | Role it belongs to | Purpose |
| --- | --- | --- |
| ecs-tasks-trust-policy.json | both ECS roles | lets ECS use the role |
| ecs-execution-secrets-policy.json | shopsphere-ecs-execution-role | read the `shopsphere/prod` secret |
| github-actions-trust-policy.json | shopsphere-github-actions-role | lets this repo's `main` branch use the role |
| github-actions-deploy-policy.json | shopsphere-github-actions-role | push to ECR, update ECS, upload to S3 |

The numbers in the trust policy are GitHub's ids for the account and the repo. GitHub sends them for all
repos created after July 15, 2026, so AWS refuses the login if they are missing.

`shopsphere-ecs-execution-role` also needs the AWS managed policy `AmazonECSTaskExecutionRolePolicy`.
In the deploy policy, replace `REPLACE_WITH_FRONTEND_BUCKET` (2 places) with your S3 bucket name.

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

Then log out and log in again. The **Admin** button appears, and you can add, edit and delete products.
A product that is in past orders cannot be deleted, because old orders need its details. Set its stock to 0 instead.
