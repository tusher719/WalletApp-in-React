import{J as t,j as e,Q as o,t as a}from"./app-BQMRjyca.js";/* empty css            */function n(){const{auth:r}=t().props;return e.jsxs(e.Fragment,{children:[e.jsxs(o,{title:"Welcome — WalletApp",children:[e.jsx("link",{rel:"preconnect",href:"https://fonts.googleapis.com"}),e.jsx("link",{rel:"preconnect",href:"https://fonts.gstatic.com",crossOrigin:"anonymous"}),e.jsx("link",{href:"https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Inter:wght@300;400;500;600&display=swap",rel:"stylesheet"}),e.jsx("style",{children:`

                    .wa-root {
                        color-scheme: light;
                        min-height: 100vh;
                        background: #f8fafc;
                        color: #0f172a;
                        font-family: 'Inter', sans-serif;
                        display: flex;
                        flex-direction: column;
                    }

                    /* ── NAV ── */
                    .wa-nav {
                        display: flex;
                        align-items: center;
                        justify-content: space-between;
                        padding: 24px 48px;
                        border-bottom: 1px solid #e2e8f0;
                        position: sticky;
                        top: 0;
                        background: #f8fafceF;
                        backdrop-filter: blur(12px);
                        z-index: 10;
                    }
                    .wa-logo {
                        display: flex;
                        align-items: center;
                        gap: 10px;
                        text-decoration: none;
                    }
                    .wa-logo-icon {
                        width: 32px;
                        height: 32px;
                        background: linear-gradient(135deg, #2563eb 0%, #1D4ED8 100%);
                        border-radius: 8px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                    }
                    .wa-logo-icon svg { width: 18px; height: 18px; }
                    .wa-logo-text {
                        font-size: 18px;
                        font-weight: 600;
                        color: #0f172a;
                        letter-spacing: -0.3px;
                    }
                    .wa-nav-actions { display: flex; align-items: center; gap: 12px; }
                    .wa-btn-ghost {
                        padding: 8px 18px;
                        border-radius: 6px;
                        border: 1px solid #cbd5e1;
                        background: transparent;
                        color: #475569;
                        font-family: 'Inter', sans-serif;
                        font-size: 14px;
                        font-weight: 500;
                        text-decoration: none;
                        cursor: pointer;
                        transition: border-color 0.15s, color 0.15s;
                    }
                    .wa-btn-ghost:hover { border-color: #475569; color: #0f172a; }
                    .wa-btn-primary {
                        padding: 8px 18px;
                        border-radius: 6px;
                        border: 1px solid #2563eb;
                        background: #2563eb;
                        color: #fff;
                        font-family: 'Inter', sans-serif;
                        font-size: 14px;
                        font-weight: 500;
                        text-decoration: none;
                        cursor: pointer;
                        transition: background 0.15s, border-color 0.15s;
                    }
                    .wa-btn-primary:hover { background: #2563EB; border-color: #2563EB; }

                    /* ── HERO ── */
                    .wa-hero {
                        flex: 1;
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        justify-content: center;
                        padding: 96px 24px 80px;
                        text-align: center;
                        position: relative;
                        overflow: hidden;
                    }
                    .wa-hero::before {
                        content: '';
                        position: absolute;
                        top: -120px;
                        left: 50%;
                        transform: translateX(-50%);
                        width: 700px;
                        height: 700px;
                        background: radial-gradient(ellipse at center, #10b9811f 0%, transparent 70%);
                        pointer-events: none;
                    }
                    .wa-badge {
                        display: inline-flex;
                        align-items: center;
                        gap: 6px;
                        padding: 5px 14px;
                        border-radius: 20px;
                        border: 1px solid #e2e8f0;
                        background: #ffffff;
                        font-size: 12px;
                        font-weight: 500;
                        color: #2563eb;
                        letter-spacing: 0.4px;
                        text-transform: uppercase;
                        margin-bottom: 32px;
                    }
                    .wa-badge-dot {
                        width: 6px;
                        height: 6px;
                        border-radius: 50%;
                        background: #2563eb;
                    }
                    .wa-hero-title {
                        font-family: 'DM Serif Display', Georgia, serif;
                        font-size: clamp(42px, 6vw, 72px);
                        font-weight: 400;
                        line-height: 1.08;
                        letter-spacing: -1.5px;
                        color: #0f172a;
                        max-width: 700px;
                        margin-bottom: 24px;
                    }
                    .wa-hero-title em {
                        font-style: italic;
                        color: #2563eb;
                    }
                    .wa-hero-sub {
                        font-size: 17px;
                        font-weight: 300;
                        line-height: 1.7;
                        color: #475569;
                        max-width: 480px;
                        margin-bottom: 48px;
                    }
                    .wa-hero-cta {
                        display: flex;
                        align-items: center;
                        gap: 14px;
                        flex-wrap: wrap;
                        justify-content: center;
                    }
                    .wa-btn-cta-primary {
                        padding: 13px 32px;
                        border-radius: 8px;
                        border: 1px solid #2563eb;
                        background: #2563eb;
                        color: #fff;
                        font-family: 'Inter', sans-serif;
                        font-size: 15px;
                        font-weight: 500;
                        text-decoration: none;
                        cursor: pointer;
                        transition: background 0.15s, transform 0.1s;
                        display: inline-flex;
                        align-items: center;
                        gap: 8px;
                    }
                    .wa-btn-cta-primary:hover { background: #2563EB; transform: translateY(-1px); }
                    .wa-btn-cta-secondary {
                        padding: 13px 32px;
                        border-radius: 8px;
                        border: 1px solid #cbd5e1;
                        background: transparent;
                        color: #0f172a;
                        font-family: 'Inter', sans-serif;
                        font-size: 15px;
                        font-weight: 500;
                        text-decoration: none;
                        cursor: pointer;
                        transition: border-color 0.15s, background 0.15s;
                    }
                    .wa-btn-cta-secondary:hover { border-color: #475569; background: #ffffff; }

                    /* ── STATS ROW ── */
                    .wa-stats {
                        display: flex;
                        align-items: center;
                        gap: 0;
                        border: 1px solid #e2e8f0;
                        border-radius: 12px;
                        background: #ffffff;
                        margin: 72px auto 0;
                        max-width: 680px;
                        width: 100%;
                        overflow: hidden;
                    }
                    .wa-stat {
                        flex: 1;
                        padding: 28px 32px;
                        text-align: center;
                        border-right: 1px solid #e2e8f0;
                    }
                    .wa-stat:last-child { border-right: none; }
                    .wa-stat-value {
                        font-family: 'DM Serif Display', serif;
                        font-size: 32px;
                        color: #0f172a;
                        letter-spacing: -0.5px;
                        margin-bottom: 4px;
                    }
                    .wa-stat-label {
                        font-size: 12px;
                        font-weight: 500;
                        color: #64748b;
                        text-transform: uppercase;
                        letter-spacing: 0.6px;
                    }

                    /* ── FEATURES ── */
                    .wa-features {
                        padding: 96px 48px;
                        max-width: 1080px;
                        margin: 0 auto;
                        width: 100%;
                    }
                    .wa-section-label {
                        font-size: 11px;
                        font-weight: 600;
                        letter-spacing: 1.2px;
                        text-transform: uppercase;
                        color: #2563eb;
                        margin-bottom: 16px;
                    }
                    .wa-section-title {
                        font-family: 'DM Serif Display', serif;
                        font-size: clamp(28px, 4vw, 40px);
                        font-weight: 400;
                        color: #0f172a;
                        letter-spacing: -0.8px;
                        margin-bottom: 64px;
                        max-width: 480px;
                    }
                    .wa-grid {
                        display: grid;
                        grid-template-columns: repeat(3, 1fr);
                        gap: 1px;
                        background: #e2e8f0;
                        border: 1px solid #e2e8f0;
                        border-radius: 12px;
                        overflow: hidden;
                    }
                    .wa-card {
                        background: #f8fafc;
                        padding: 36px 32px;
                        transition: background 0.15s;
                    }
                    .wa-card:hover { background: #ffffff; }
                    .wa-card-icon {
                        width: 40px;
                        height: 40px;
                        border-radius: 10px;
                        background: #ffffff;
                        border: 1px solid #e2e8f0;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        margin-bottom: 20px;
                    }
                    .wa-card-icon svg { width: 20px; height: 20px; color: #2563eb; }
                    .wa-card-title {
                        font-size: 15px;
                        font-weight: 600;
                        color: #0f172a;
                        margin-bottom: 10px;
                    }
                    .wa-card-desc {
                        font-size: 14px;
                        font-weight: 300;
                        line-height: 1.65;
                        color: #475569;
                    }

                    /* ── FOOTER ── */
                    .wa-footer {
                        border-top: 1px solid #e2e8f0;
                        padding: 28px 48px;
                        display: flex;
                        align-items: center;
                        justify-content: space-between;
                    }
                    .wa-footer-copy {
                        font-size: 13px;
                        color: #64748b;
                    }
                    .wa-footer-link {
                        font-size: 13px;
                        color: #64748b;
                        text-decoration: none;
                        transition: color 0.15s;
                    }
                    .wa-footer-link:hover { color: #475569; }
                    .wa-footer-links {
                        display: flex;
                        gap: 24px;
                    }

                    .wa-root .wa-hero-sub {
                        margin-bottom: 32px !important;
                    }
                    .wa-root .wa-hero-title {
                        padding-bottom: 20px;
                    }
                    .wa-root .wa-section-label {
                        margin-bottom: 12px !important;
                    }
                    .wa-root .wa-section-title {
                        padding-bottom: 32px;
                        margin-bottom: 0;
                    }
                    .wa-root a:focus-visible {
                        outline: 2px solid #2563eb;
                        outline-offset: 3px;
                    }
                    @media (min-width: 769px) and (max-width: 1024px) {
                        .wa-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
                    }
                    @media (max-width: 768px) {
                        .wa-nav { padding: 16px 20px; }
                        .wa-hero { padding: 64px 20px 56px; }
                        .wa-stats { flex-direction: column; }
                        .wa-stat { border-right: none; border-bottom: 1px solid #e2e8f0; }
                        .wa-stat:last-child { border-bottom: none; }
                        .wa-features { padding: 64px 20px; }
                        .wa-grid { grid-template-columns: 1fr; }
                        .wa-footer { flex-direction: column; gap: 12px; padding: 24px 20px; }
                    }
                    @media (max-width: 420px) {
                        .wa-nav { padding: 12px; gap: 8px; }
                        .wa-logo { gap: 6px; }
                        .wa-logo-text { font-size: 15px; }
                        .wa-nav-actions { gap: 6px; }
                        .wa-nav-actions a { padding: 9px 10px; font-size: 12px; }
                        .wa-hero-cta { width: 100%; }
                        .wa-hero-cta a { text-align: center; justify-content: center; }
                        .wa-card { padding: 24px 20px; }
                    }

                    @media (prefers-reduced-motion: reduce) {
                        .wa-root *, .wa-root *::before, .wa-root *::after { transition: none !important; }
                    }
                `})]}),e.jsxs("div",{className:"wa-root",children:[e.jsxs("nav",{className:"wa-nav",children:[e.jsxs("a",{href:"/",className:"wa-logo",children:[e.jsx("span",{className:"wa-logo-icon",children:e.jsxs("svg",{viewBox:"0 0 18 18",fill:"none",xmlns:"http://www.w3.org/2000/svg",children:[e.jsx("rect",{x:"2",y:"5",width:"14",height:"10",rx:"2",stroke:"white",strokeWidth:"1.5"}),e.jsx("path",{d:"M2 8h14",stroke:"white",strokeWidth:"1.5"}),e.jsx("circle",{cx:"13",cy:"11.5",r:"1",fill:"white"})]})}),e.jsx("span",{className:"wa-logo-text",children:"WalletApp"})]}),e.jsx("div",{className:"wa-nav-actions",children:r.user?e.jsx(a,{href:route("dashboard"),className:"wa-btn-primary",children:"Go to Dashboard"}):e.jsxs(e.Fragment,{children:[e.jsx(a,{href:route("login"),className:"wa-btn-ghost",children:"Log in"}),e.jsx(a,{href:route("register"),className:"wa-btn-primary",children:"Get started"})]})})]}),e.jsxs("section",{className:"wa-hero",children:[e.jsxs("span",{className:"wa-badge",children:[e.jsx("span",{className:"wa-badge-dot"}),"Personal Finance"]}),e.jsxs("h1",{className:"wa-hero-title",children:["Your money,",e.jsx("br",{}),e.jsx("em",{children:"finally organised"})]}),e.jsx("p",{className:"wa-hero-sub",children:"Track income, expenses, and budgets in one place. WalletApp gives you a clear picture of where every taka goes."}),e.jsx("div",{className:"wa-hero-cta",children:r.user?e.jsxs(a,{href:route("dashboard"),className:"wa-btn-cta-primary",children:["Open Dashboard",e.jsx("svg",{width:"16",height:"16",viewBox:"0 0 16 16",fill:"none",children:e.jsx("path",{d:"M3 8h10M9 4l4 4-4 4",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round"})})]}):e.jsxs(e.Fragment,{children:[e.jsxs(a,{href:route("register"),className:"wa-btn-cta-primary",children:["Create free account",e.jsx("svg",{width:"16",height:"16",viewBox:"0 0 16 16",fill:"none",children:e.jsx("path",{d:"M3 8h10M9 4l4 4-4 4",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round"})})]}),e.jsx(a,{href:route("login"),className:"wa-btn-cta-secondary",children:"Sign in"})]})})]}),e.jsxs("section",{className:"wa-features",children:[e.jsx("p",{className:"wa-section-label",children:"What you get"}),e.jsx("h2",{className:"wa-section-title",children:"Everything you need to stay on top of your finances"}),e.jsxs("div",{className:"wa-grid",children:[e.jsxs("div",{className:"wa-card",children:[e.jsx("div",{className:"wa-card-icon",children:e.jsx("svg",{viewBox:"0 0 20 20",fill:"none",xmlns:"http://www.w3.org/2000/svg",children:e.jsx("path",{d:"M3 10l4 4 10-8",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round"})})}),e.jsx("div",{className:"wa-card-title",children:"Transaction tracking"}),e.jsx("div",{className:"wa-card-desc",children:"Log every income and expense. Categorise, tag, and filter to find exactly what you're looking for."})]}),e.jsxs("div",{className:"wa-card",children:[e.jsx("div",{className:"wa-card-icon",children:e.jsxs("svg",{viewBox:"0 0 20 20",fill:"none",xmlns:"http://www.w3.org/2000/svg",children:[e.jsx("rect",{x:"2",y:"2",width:"16",height:"16",rx:"3",stroke:"currentColor",strokeWidth:"1.5"}),e.jsx("path",{d:"M6 10h8M6 14h5",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round"}),e.jsx("path",{d:"M6 6h8",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round"})]})}),e.jsx("div",{className:"wa-card-title",children:"Budget planning"}),e.jsx("div",{className:"wa-card-desc",children:"Set monthly budgets per category. Get notified before you overspend and stay within your limits."})]}),e.jsxs("div",{className:"wa-card",children:[e.jsx("div",{className:"wa-card-icon",children:e.jsx("svg",{viewBox:"0 0 20 20",fill:"none",xmlns:"http://www.w3.org/2000/svg",children:e.jsx("path",{d:"M4 16l4-6 3 3 3-4 3 3",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round"})})}),e.jsx("div",{className:"wa-card-title",children:"Visual reports"}),e.jsx("div",{className:"wa-card-desc",children:"Charts and summaries that make your financial habits easy to read at a glance — weekly or monthly."})]}),e.jsxs("div",{className:"wa-card",children:[e.jsx("div",{className:"wa-card-icon",children:e.jsxs("svg",{viewBox:"0 0 20 20",fill:"none",xmlns:"http://www.w3.org/2000/svg",children:[e.jsx("circle",{cx:"10",cy:"10",r:"7",stroke:"currentColor",strokeWidth:"1.5"}),e.jsx("path",{d:"M10 7v4l2.5 2.5",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round"})]})}),e.jsx("div",{className:"wa-card-title",children:"Recurring transactions"}),e.jsx("div",{className:"wa-card-desc",children:"Set up recurring entries for rent, subscriptions, and salaries. Never miss a regular transaction again."})]}),e.jsxs("div",{className:"wa-card",children:[e.jsx("div",{className:"wa-card-icon",children:e.jsx("svg",{viewBox:"0 0 20 20",fill:"none",xmlns:"http://www.w3.org/2000/svg",children:e.jsx("path",{d:"M4 4h5v5H4zM11 4h5v5h-5zM4 11h5v5H4zM11 11h5v5h-5z",stroke:"currentColor",strokeWidth:"1.5",strokeLinejoin:"round"})})}),e.jsx("div",{className:"wa-card-title",children:"Multiple accounts"}),e.jsx("div",{className:"wa-card-desc",children:"Manage cash, bank, and mobile banking accounts separately. See your total net worth in one view."})]}),e.jsxs("div",{className:"wa-card",children:[e.jsx("div",{className:"wa-card-icon",children:e.jsxs("svg",{viewBox:"0 0 20 20",fill:"none",xmlns:"http://www.w3.org/2000/svg",children:[e.jsx("path",{d:"M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v2",stroke:"currentColor",strokeWidth:"1.5"}),e.jsx("rect",{x:"2",y:"8",width:"16",height:"10",rx:"2",stroke:"currentColor",strokeWidth:"1.5"}),e.jsx("path",{d:"M10 12v2",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round"})]})}),e.jsx("div",{className:"wa-card-title",children:"Export & backup"}),e.jsx("div",{className:"wa-card-desc",children:"Download your data as PDF or CSV anytime. Your records are always yours to keep."})]})]})]}),e.jsxs("footer",{className:"wa-footer",children:[e.jsxs("span",{className:"wa-footer-copy",children:["© ",new Date().getFullYear()," WalletApp · Tusher Development"]}),e.jsx("div",{className:"wa-footer-links",children:r.user?e.jsx(a,{href:route("dashboard"),className:"wa-footer-link",children:"Dashboard"}):e.jsxs(e.Fragment,{children:[e.jsx(a,{href:route("login"),className:"wa-footer-link",children:"Log in"}),e.jsx(a,{href:route("register"),className:"wa-footer-link",children:"Register"})]})})]})]})]})}export{n as default};
