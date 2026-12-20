export default async (request) => {
  const url = new URL(request.url);
  const muxPath = url.pathname.replace("/mux-stream/", "");
  const targetUrl = `https://stream.mux.com/${muxPath}${url.search}`;
 
  const response = await fetch(targetUrl, {
    headers: {
      Range: request.headers.get("Range") || "",
    },
  });
 
  const contentType = response.headers.get("content-type") || "";
 
  // Rewrite internal Mux URLs inside .m3u8 manifests to route through Netlify
  if (contentType.includes("mpegurl") || url.pathname.endsWith(".m3u8")) {
    let text = await response.text();
    text = text.replace(/https:\/\/stream\.mux\.com\//g, `${url.origin}/mux-stream/`);
    return new Response(text, {
      status: response.status,
      headers: {
        "Content-Type": contentType,
        "Access-Control-Allow-Origin": "*",
      },
    });
  }
 
  return response;
};
 
export const config = { path: "/mux-stream/*" };
 
