import os, json, decimal
import boto3

dynamodb = boto3.resource("dynamodb")
TABLE = dynamodb.Table(os.environ["TABLE_NAME"])

def _conv(o):
    if isinstance(o, decimal.Decimal):
        return float(o)
    raise TypeError

def _resp(status, body):
    return {
        "statusCode": status,
        "headers": {"Content-Type": "application/json"},
        "body": json.dumps(body, default=_conv)
    }

def handler(event, context):
    _id = event.get("pathParameters", {}).get("id")
    if not _id:
        return _resp(400, {"error": "id lipsă în path"})

    r = TABLE.get_item(Key={"id": _id})
    item = r.get("Item")
    if not item:
        return _resp(404, {"error": "nu există rezultat pentru id"})

    return _resp(200, item)
