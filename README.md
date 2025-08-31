# 🖼️ Serverless Image Analyzer (AWS + SAM)

A serverless web application that analyzes images using **Amazon Rekognition** and returns detected labels.  
Built with **AWS SAM**, **API Gateway**, **Lambda**, **DynamoDB**, and **S3**. Includes a static frontend (HTML/JS) hosted in S3.

---

## 🚀 Features
- **Upload images** from browser via presigned URL (secure, direct-to-S3).
- **Automatic analysis** triggered by S3 → Lambda → Rekognition.
- **Results stored in DynamoDB** (`status`, `labels`, `error`).
- **Query results via API Gateway** (`/result/{id}`).
- **Frontend UI**: simple static page hosted in S3.

---

## 🏗️ Architecture
[Browser / UI]
|
v
[API Gateway] -- POST /upload/presign --> [Presign Lambda] -- returns S3 URL
|
+-- GET /result/{id} --> [GetResult Lambda] -- reads from DynamoDB

[S3 Upload Bucket] -- ObjectCreated --> [Analyze Lambda] -- Rekognition
|
v
[DynamoDB Table]

---

## 🛠️ Technologies
- **AWS SAM** (deployment & infrastructure as code)
- **Amazon API Gateway (HTTP API)**
- **AWS Lambda** (Python 3.12)
- **Amazon S3** (uploads + static website hosting)
- **Amazon DynamoDB** (NoSQL results table)
- **Amazon Rekognition** (image label detection)
- **HTML + Vanilla JS frontend**

---

## 📂 Project Structure
serverless-image-analyzer/
├─ src/ # Lambda source code
│ ├─ analyze.py # Triggered by S3 → calls Rekognition
│ ├─ get_result.py # GET /result/{id}
│ └─ presign.py # POST /upload/presign
├─ web/ # Static frontend (upload + analyze)
│ ├─ index.html
│ └─ app.js
├─ template.yaml # AWS SAM template
├─ samconfig.toml # SAM deploy configuration
└─ README.md # Project documentation (this file)

---

## ⚡ Deployment

### 1. Build & Deploy with SAM
```bash
sam build
sam deploy --guided
Stack name: img-analyzer-dev

Region: eu-central-1

Stage: dev

Capabilities: CAPABILITY_IAM

2. Outputs

After deploy, note:

ApiUrl → https://xxxxxx.execute-api.eu-central-1.amazonaws.com/dev

UploadsBucketName → your S3 bucket for uploads

TableName → DynamoDB table

3. Frontend Hosting (S3 Static Website)
aws s3 mb s3://your-unique-site-bucket --region eu-central-1
aws s3 website s3://your-unique-site-bucket --index-document index.html

# Make objects public
aws s3api put-public-access-block --bucket your-unique-site-bucket \
  --public-access-block-configuration BlockPublicAcls=false,IgnorePublicAcls=false,BlockPublicPolicy=false,RestrictPublicBuckets=false

# Set bucket policy
aws s3api put-bucket-policy --bucket your-unique-site-bucket --policy file://webpolicy.json

# Upload frontend
aws s3 sync ./web s3://your-unique-site-bucket/
🔎 Usage

Open the static site (bucket website endpoint).

Paste your ApiUrl into the input field.

Select an image → Analyze.

Results appear (labels + confidence scores).

---

## 🔧 Cum îl pui
1. În folderul proiectului, înlocuiești `README.md` cu cel de mai sus (salvezi).  
   - Poți deschide cu VS Code:  
     ```powershell
     code README.md
     ```
   - Ștergi ce e acum → lipești textul nou → `Ctrl+S`.

2. **Test local**:  
   ```powershell
   type README.md


 Rusu Gabriel - Cloud & Python Enthusiast