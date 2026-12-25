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

    <!-- Yandex.Metrika counter -->
    <% if (yandexMetricaId) { %>
    <script type="text/javascript" >
      (function(m,e,t,r,i,k,a){
        m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
        m[i].l=1*new Date();
        k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
      })(window, document, "script", "https://mc.yandex.ru/metrika/tag.js", "ym");
      ym(<%= yandexMetricaId %>, "init", {
          clickmap:true,
          trackLinks:true,
          accurateTrackBounce:true,
          webvisor:true
      });
    </script>
    <noscript><div><img src="https://mc.yandex.ru/watch/<%= yandexMetricaId %>" style="position:absolute; left:-9999px;" alt="" /></div></noscript>
    <% } %>
    <!-- /Yandex.Metrika counter -->

    <style>#project-content{display:contents}</style>
    <style><%- cssContent %></style>
  </head>
  <body><%- body %></body>
</html>`;
