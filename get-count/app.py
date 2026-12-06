import json

import boto3

dynamodb = boto3.client("dynamodb")

TABLE_NAME = "Count_Table"
KEY = {"Count": {"S": "Visitors"}}
CORS_HEADERS = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
}


def lambda_handler(event, context):
    if event.get("httpMethod") == "OPTIONS":
        return {"statusCode": 200, "headers": CORS_HEADERS, "body": ""}

    try:
        response = dynamodb.get_item(
            TableName=TABLE_NAME,
            Key=KEY,
            ProjectionExpression="visitor_count",
        )

        item = response.get("Item", {})
        count = item.get("visitor_count", {}).get("N", "0")

        return {
            "statusCode": 200,
            "headers": CORS_HEADERS,
            "body": count,
        }
    except Exception as e:
        return {
            "statusCode": 500,
            "headers": CORS_HEADERS,
            "body": json.dumps({"error": str(e)}),
        }
