import os, json, uuid
import boto3

s3 = boto3.client("s3")
BUCKET = os.environ["BUCKET_NAME"]

ALLOWED = {
    "image/jpeg": ".jpg",
    "image/png":  ".png",
    "image/webp": ".webp",
}

def _resp(code, body):
    return {"statusCode": code,
            "headers": {"Content-Type": "application/json"},
            "body": json.dumps(body)}

def handler(event, context):
    try:
        body = json.loads(event.get("body") or "{}")
        content_type = (body.get("contentType") or "").lower()

        if content_type not in ALLOWED:
            return _resp(400, {"error": "contentType invalid (image/jpeg|image/png|image/webp)"})

        ext = ALLOWED[content_type]
        _id = str(uuid.uuid4())
        key = f"uploads/{_id}{ext}"

        # << NU punem ServerSideEncryption aici! >>
        url = s3.generate_presigned_url(
            ClientMethod="put_object",
            Params={
                "Bucket": BUCKET,
                "Key": key,
                "ContentType": content_type
            },
            ExpiresIn=900,
            HttpMethod="PUT"
        )

        return _resp(200, {"id": _id, "url": url, "s3Key": key})

    except Exception as e:
        return _resp(500, {"error": str(e)})
