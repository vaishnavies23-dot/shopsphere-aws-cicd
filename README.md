# ShopSphere – AWS Shopping Cart Application

**A containerized online shopping application deployed on Amazon Web Services with Docker and ECS Fargate.**

[Live Application](http://shopsphere-frontend-344402844017.s3-website.ap-south-2.amazonaws.com) | [API Health Check](http://shopsphere-alb-2065307221.ap-south-2.elb.amazonaws.com/api/health) | [GitHub Repository](https://github.com/vaishnavies23-dot/shopsphere-aws-cicd)

> The live links work only while the AWS resources are running. They may be switched off later to save cost.

## 1. Project Overview

ShopSphere is an online shopping web application. Customers can register, log in, search products, add items to a cart, place an order and see their order history. An admin can add, edit and delete products.

The React frontend is hosted on Amazon S3. The Node.js backend runs as a Docker container on Amazon ECS Fargate behind an Application Load Balancer, and the data is stored in Amazon RDS MySQL.

## 2. Project Objectives

- Build a working shopping cart with login, cart, checkout and order history.
- Give the admin a page to manage products and stock.
- Package the backend as a Docker image and store it in Amazon ECR.
- Run the container on ECS Fargate without managing servers.
- Store data in a managed MySQL database that is not open to the internet.
- Keep passwords and keys out of the source code with AWS Secrets Manager.
- Run the backend and database in private subnets.
- Test, build and deploy automatically with GitHub Actions.

## 3. Technologies and AWS Services Used

| Service | Implementation |
|---|---|
| Amazon VPC | 2 public and 2 private subnets in two Availability Zones, with one NAT gateway |
| Amazon S3 | Hosts the React website files (static website hosting) |
| Application Load Balancer | Receives API requests and sends them to healthy containers |
| Amazon ECS Fargate | Runs 2 backend containers in private subnets, with automatic rollback if a deployment fails |
| Amazon ECR | Stores the backend Docker image |
| Amazon RDS MySQL | Stores users, products, carts and orders in a private database |
| AWS Secrets Manager | Stores the database URL, JWT secret and allowed website address |
| Amazon CloudWatch | Stores the container logs |
| AWS IAM | Separate roles for ECS task execution, the application and GitHub Actions |

**Region:** Asia Pacific (Hyderabad), `ap-south-2`

**Frontend:** React 19, TypeScript, Vite

**Backend:** Node.js 22, Express, TypeScript, Prisma

**CI/CD:** GitHub Actions

## 4. System Architecture

```mermaid
graph TD
    U[User Browser] --> FE[S3 Frontend Website]
    U --> ALB[Application Load Balancer]

    subgraph VPC
        subgraph PUB[Public Subnets]
            ALB
            NAT[NAT Gateway]
        end
        subgraph PRI[Private Subnets]
            ECS[ECS Fargate - 2 Tasks]
            RDS[RDS MySQL]
        end
    end

    ALB --> ECS
    ECS --> RDS
    ECS --> NAT
    NAT --> AWS[ECR, Secrets Manager, CloudWatch Logs]

    GH[GitHub Actions] --> ECR[Push image to ECR]
    ECR --> DEP[Update ECS service]
    GH --> S3UP[Upload website to S3]
```

## 5. Application Workflow

### Register and Login
1. The user registers with a name, email and password.
2. The backend hashes the password with bcrypt and saves the user in MySQL.
3. After login, the backend returns a JWT token that is valid for 1 hour.
4. The frontend sends this token with every cart and order request.

### Add to Cart
1. The frontend calls `POST /api/cart` with the product and quantity.
2. The load balancer sends the request to the backend container on port 5000.
3. The backend checks the token and the available stock.
4. The item is saved in the database.
5. In the cart, the user can change the quantity or remove the item.

### Checkout
1. The frontend calls `POST /api/orders`.
2. The backend checks the stock and calculates the total.
3. It creates the order, reduces the stock and empties the cart in one database transaction. If any step fails, nothing is saved.
4. The order appears in **My Orders**.

### Product Management (Admin)
1. The admin logs in, and the **Admin** button appears.
2. The admin adds, edits or deletes a product. The backend checks the admin role on each request.
3. A product that is in past orders cannot be deleted, because old orders need its details. The admin sets its stock to 0 instead.

### CI/CD Pipeline
1. A push to `main` that changes `server/` starts the backend workflow. It runs the tests, builds the Docker image, pushes it to ECR and updates the ECS service.
2. A push that changes `client/` starts the frontend workflow. It builds the React app and uploads it to S3.

Both workflows log in to AWS with a temporary IAM role. If the tests fail, the backend is not deployed.

## 6. API Endpoints

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| GET | `/api/health` | Check the API and database | Public |
| GET | `/api/version` | Show the application version | Public |
| POST | `/api/auth/register` | Create an account | Public |
| POST | `/api/auth/login` | Log in and get a token | Public |
| GET | `/api/products` | List or search products (`?search=name`) | Public |
| GET | `/api/products/:id` | View one product | Public |
| POST | `/api/products` | Add a product | Admin |
| PUT | `/api/products/:id` | Edit a product or its stock | Admin |
| DELETE | `/api/products/:id` | Delete a product | Admin |
| POST | `/api/cart` | Add an item to the cart | Logged-in user |
| GET | `/api/cart` | View the cart | Logged-in user |
| PUT | `/api/cart/:id` | Change the quantity of an item | Logged-in user |
| DELETE | `/api/cart/:id` | Remove an item from the cart | Logged-in user |
| POST | `/api/orders` | Place an order | Logged-in user |
| GET | `/api/orders` | View order history | Logged-in user |

## 7. Security Implementation

- Passwords are hashed with bcrypt before they are saved.
- Cart and order routes need a valid JWT token.
- Users can see and change only their own cart and orders.
- Only an admin can add, edit or delete products.
- Database and JWT secrets are stored in AWS Secrets Manager, not in GitHub.
- Security groups allow the internet to reach only the load balancer, the load balancer to reach only the container, and the container to reach the database.
- The backend containers and the database are in private subnets, and the database has no public access.
- GitHub Actions uses a temporary IAM role (OIDC), so no AWS access keys are stored in GitHub.

## 8. Testing and Results

These features were tested on the deployed application:

| Test | Result |
|---|---|
| API health check with database connection | Successful |
| Product listing from the database | Successful |
| User registration and login | Successful |
| Register with an email that already exists | Rejected with "Email already registered" |
| Login with a wrong password | Rejected with "Invalid login details" |
| Add to cart and change quantity | Successful |
| Checkout and order history | Successful |
| Two healthy containers behind the load balancer | Successful |
| Backend tests and deployment with GitHub Actions | Successful |
| Frontend deployment with GitHub Actions | Successful |

The admin features (add, edit and delete product) are in the code but are not yet tested on AWS.

## 9. Project Challenges and Learning

- **Different regions:** some resources were first created in Mumbai, so I moved the setup to Hyderabad and updated the workflow and task definition files.
- **Database creation error:** RDS rejected the first password because of a character it does not allow.
- **Docker engine not running:** I updated WSL and restarted before building the image.
- **GitHub Secrets and Variables:** the workflow read Variables, but I had saved the values as Secrets, so the AWS login failed.
- **IAM role for GitHub Actions:** AWS refused the role request from GitHub because the trust policy did not match the identity GitHub sends for new repositories. After the policy was corrected, both workflows passed.
- **CloudFront:** AWS asked for account verification before CloudFront can be used, so the website runs on S3 static hosting for now.
- **Cost control:** I deleted the first deployment after testing and built it again later, because services such as the load balancer and database cost money even without users.

## 10. Future Enhancements

- Add CloudFront with HTTPS and make the S3 bucket private after AWS verifies the account.
- Set up the admin user on AWS and test the admin page there.
- Show product images on the website.
- Let the admin update the order status.

## 11. Project Screenshots

### Application

**Products Page**

![Products Page](screenshots/01-products.png)

**Register**

![Register](screenshots/04-register.png)

**Cart with Quantity Change**

![Cart with Quantity Change](screenshots/05-cart.png)

**Order Placed**

![Order Placed](screenshots/02-order-placed.png)

**Duplicate Email Rejected**

![Duplicate Email Rejected](screenshots/06-duplicate-email.png)

**Wrong Password Rejected**

![Wrong Password Rejected](screenshots/07-wrong-password.png)

**API Health Check**

![API Health Check](screenshots/03-api-health.png)

### AWS Services

**VPC Resource Map**

![VPC Resource Map](screenshots/19-vpc-resource-map.png)

**ECS Cluster with 2 Running Tasks**

![ECS Cluster with 2 Running Tasks](screenshots/08-ecs-cluster.png)

**Target Group with 2 Healthy Targets**

![Target Group with 2 Healthy Targets](screenshots/09-target-group.png)

**Application Load Balancer**

![Application Load Balancer](screenshots/10-load-balancer.png)

**RDS MySQL Database**

![RDS MySQL Database](screenshots/11-rds.png)

**ECR Repository**

![ECR Repository](screenshots/12-ecr.png)

**Secrets Manager**

![Secrets Manager](screenshots/13-secrets-manager.png)

**CloudWatch Log Group**

![CloudWatch Log Group](screenshots/14-cloudwatch.png)

### CI/CD with GitHub Actions

**Backend CI/CD Run #6 Passed**

![Backend CI/CD Run #6 Passed](screenshots/15-backend-pipeline.png)

**Frontend CI/CD Run #8 Passed**

![Frontend CI/CD Run #8 Passed](screenshots/16-frontend-pipeline.png)

The older failed runs in these lists are from before the AWS role was fixed.

**ECS Deployment Started by GitHub Actions**

![ECS Deployment Started by GitHub Actions](screenshots/17-ecs-auto-deployment.png)

**ECR Images**

![ECR Images](screenshots/18-ecr-images.png)

The image tag `c68dc172ea26-1` was built by GitHub Actions from commit `c68dc17`. The tag `1.0` is the first image, which I pushed by hand.

## 12. Project Structure

```
shopsphere-aws-cicd/
├── server/                     Express API
│   ├── prisma/                 Database schema and migrations
│   ├── src/
│   │   ├── config/             Database connection
│   │   ├── middleware/         Login check and admin check
│   │   ├── routes/             API routes: auth, products, cart, orders
│   │   ├── app.ts              Connects the routes
│   │   └── server.ts           Starts the server
│   ├── tests/                  Jest tests
│   └── Dockerfile
├── client/                     React application
│   └── src/
│       ├── components/         Reusable parts such as Navbar and ProductCard
│       ├── pages/              One file per page: Products, Login, Cart, Orders, Admin
│       ├── services/           Sends requests to the API
│       └── store/              Shared data: products, cart and login
├── infrastructure/
│   ├── task-definition.json    ECS task definition
│   └── iam-policies/           IAM policies for ECS and GitHub Actions
├── screenshots/                Project screenshots
└── .github/workflows/          GitHub Actions workflows
```

## 13. Project Links

- **Live Application:** http://shopsphere-frontend-344402844017.s3-website.ap-south-2.amazonaws.com
- **API Health Check:** http://shopsphere-alb-2065307221.ap-south-2.elb.amazonaws.com/api/health
- **GitHub Repository:** https://github.com/vaishnavies23-dot/shopsphere-aws-cicd

## Author

**Vaishu**

GitHub: https://github.com/vaishnavies23-dot

*Hands-on AWS project. The code and setup steps were prepared with AI assistance. I deployed and tested the application on AWS myself.*
