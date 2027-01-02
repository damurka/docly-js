---
title: GraphQL and AsyncAPI
description: Document a GraphQL API, or messages over a WebSocket.
icon: bolt
order: 5
---

Docly reads two more kinds of document. Use them as you would an OpenAPI one: pages, search, languages and [AI tools](../configure/ai-tools.md) all work the same.

## GraphQL

Give Docly your schema, and your API's address:

:::tabs
@tab Config file
```json title="docly.config.json"
{ "spec": "schema.graphql", "serverUrl": "https://api.acme.dev/graphql" }
```
@tab C#
```csharp
app.MapDocly("/docs", o =>
{
    o.ServerUrl = "https://api.acme.dev/graphql";
    o.WithSpecProvider(async (_, _) => await File.ReadAllTextAsync("schema.graphql"));
});
```
:::

Every query and mutation gets a page, with a query that's ready to send:

```graphql
query Order($id: ID!) {
  order(id: $id) {
    id
    status
  }
}
```

- **Try it** sends the query to your API, and your readers can change its fields.
- **Types** have pages too. The text in your schema (`"""like this"""`) becomes their description.
- **No file?** The answer to an introspection query, as JSON, works too.
- **Subscriptions** are documented, but Try it can't keep a connection open for them.

## AsyncAPI

[AsyncAPI](https://www.asyncapi.com) describes messages over a connection that stays open, such as a WebSocket or Kafka. Docly reads versions 2 and 3:

```json title="docly.config.json"
{ "spec": "asyncapi.yaml" }
```

Each message gets a page: who sends it, its fields and an example. For a WebSocket, there's also code to connect:

```js
const socket = new WebSocket("wss://chat.acme.dev/rooms/1");

socket.addEventListener("message", (event) => {
  const message = JSON.parse(event.data);
  console.log(message);
});
```

:::note Who sends, and who receives?
The pages say it from your reader's side. What your app sends, they **receive**.
:::

- **Fields** must be described in JSON Schema. Avro and Protobuf aren't read.
- **Sign-in** for the connection isn't shown.

## More than one

A site can have them side by side, with a menu to choose:

```json title="docly.config.json"
{
  "documents": [
    { "name": "REST", "spec": "openapi.yaml" },
    { "name": "GraphQL", "spec": "schema.graphql" },
    { "name": "Live", "spec": "asyncapi.yaml" }
  ]
}
```
