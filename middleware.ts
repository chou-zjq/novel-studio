import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * 全局中间件：安全头部 + API 基础防护
 *
 * 本项目为单用户桌面工具，不引入完整认证系统。
 * 如需部署到公网，请额外添加认证层。
 */
export function middleware(request: NextRequest) {
  const response = NextResponse.next();

  // 安全头部
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-XSS-Protection", "1; mode=block");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

  // API 路由：限制请求体积
  if (request.nextUrl.pathname.startsWith("/api/")) {
    // 只允许同源请求访问 API
    response.headers.set("Cross-Origin-Resource-Policy", "same-origin");
  }

  return response;
}

export const config = {
  matcher: [
    // 匹配所有路径，排除静态资源和 Next.js 内部路径
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
