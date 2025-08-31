import os, json, urllib.parse
import boto3
from decimal import Decimal, ROUND_HALF_UP

s3 = boto3.client("s3")
rek = boto3.client("rekognition")
dynamodb = boto3.resource("dynamodb")
TABLE = dynamodb.Table(os.environ["TABLE_NAME"])

MIN_CONF = float(os.getenv("MIN_CONFIDENCE", "70"))
MAX_LABELS = int(os.getenv("MAX_LABELS", "20"))

def d2(x: float) -> Decimal:
    return Decimal(str(x)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)

def handler(event, context):
    for rec in event.get("Records", []):
        bucket = rec["s3"]["bucket"]["name"]
        key = urllib.parse.unquote_plus(rec["s3"]["object"]["key"])
        _id = key.rsplit("/", 1)[-1].split(".")[0]

        try:
            obj = s3.get_object(Bucket=bucket, Key=key)
            body = obj["Body"].read()

            resp = rek.detect_labels(
                Image={"Bytes": body},
                MaxLabels=MAX_LABELS,
                MinConfidence=MIN_CONF
            )

            labels = [
                {"Name": l["Name"], "Confidence": d2(float(l["Confidence"]))}
                for l in resp.get("Labels", [])
            ]
            labels.sort(key=lambda x: x["Confidence"], reverse=True)

            TABLE.update_item(
                Key={"id": _id},
                UpdateExpression="SET #s = :s, labels = :l REMOVE #err",
                ExpressionAttributeNames={
                    "#s": "status",
                    "#err": "error"  # alias pt. cuvânt rezervat
                },
                ExpressionAttributeValues={
                    ":s": "COMPLETED",
                    ":l": labels
                }
            )

        except Exception as e:
            TABLE.update_item(
                Key={"id": _id},
                UpdateExpression="SET #s = :s, #err = :e",
                ExpressionAttributeNames={
                    "#s": "status",
                    "#err": "error"
                },
                ExpressionAttributeValues={
                    ":s": "ERROR",
                    ":e": str(e)
                }
            )

    return {"statusCode": 200, "body": json.dumps({"ok": True})}
