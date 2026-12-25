export const previewTemplate = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title><%= name %></title>

    <!-- Open Graph Meta Tags -->
    <meta property="og:title" content="<%= name %>" />
    <meta property="og:description" content="<%= description %>" />
    <% if (image) { %><meta property="og:image" content="<%= image %>" /><% } %>
    <meta property="og:url" content="<%= projectUrl %>" />
    <meta property="og:type" content="website" />

    <!-- Twitter Card Meta Tags -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="<%= name %>" />
    <meta name="twitter:description" content="<%= description %>" />
    <% if (image) { %><meta name="twitter:image" content="<%= image %>" /><% } %>

    <meta name="robots" content="noindex, nofollow" />
    <style>#project-content{display:contents}</style>
    <style><%- cssContent %></style>
  </head>
  <body><%- body %></body>
</html>`;
