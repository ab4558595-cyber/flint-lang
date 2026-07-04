{
  "brand": {
    "name": "Flint",
    "attributes": [
      "polished developer-tool",
      "calm high-contrast dark",
      "terminal-native",
      "credible + premium",
      "fast + ergonomic"
    ],
    "visual_personality": {
      "style_fusion": [
        "Linear-like restraint + spacing",
        "Raycast glassy highlights (very subtle)",
        "Warp terminal clarity",
        "Replit marketing friendliness (landing only)"
      ],
      "do_not": [
        "No purple UI accents (AI app restriction)",
        "No loud gradients; gradients only as subtle section backdrops",
        "No centered reading layouts",
        "No skeuomorphic heavy shadows"
      ]
    }
  },

  "design_tokens": {
    "fonts": {
      "ui": {
        "family": "Space Grotesk",
        "fallback": "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial",
        "weights": { "regular": 400, "medium": 500, "semibold": 600 }
      },
      "mono": {
        "family": "JetBrains Mono",
        "fallback": "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, Liberation Mono, Courier New, monospace",
        "weights": { "regular": 400, "medium": 500 }
      },
      "import": {
        "google_fonts": [
          "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap"
        ],
        "instructions": "Add the Google Fonts <link> in /app/frontend/public/index.html (preferred) or import in /app/frontend/src/index.css. Apply ui font to body and mono font to code/editor/console blocks."
      }
    },

    "typography_scale": {
      "h1": "text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight",
      "h2": "text-base md:text-lg font-medium text-muted-foreground",
      "body": "text-sm md:text-base leading-relaxed",
      "small": "text-xs text-muted-foreground",
      "mono_ui": "font-mono text-[13px] leading-[1.55]",
      "mono_console": "font-mono text-[12.5px] leading-[1.6]"
    },

    "color_system": {
      "note": "Use layered near-blacks (not pure black). Keep text off-white (not pure white).",
      "base_hex": {
        "bg_0": "#0B0F14",
        "bg_1": "#0F1620",
        "surface_0": "#111A24",
        "surface_1": "#162231",
        "surface_2": "#1B2A3B",
        "border": "#243447",
        "border_soft": "#1B2A3B",
        "text": "#E6EDF6",
        "text_muted": "#A9B6C7",
        "text_faint": "#7F90A6",

        "accent": "#2DD4BF",
        "accent_2": "#60A5FA",
        "focus_ring": "#2DD4BF",

        "success": "#34D399",
        "warning": "#FBBF24",
        "danger": "#FB7185",
        "info": "#60A5FA",

        "terminal_green": "#34D399",
        "terminal_red": "#FB7185",
        "terminal_amber": "#FBBF24",
        "terminal_blue": "#60A5FA"
      },

      "shadcn_hsl_mapping": {
        "instructions": "Update :root and .dark tokens in /app/frontend/src/index.css to match this palette. Prefer setting .dark as default on <html> or <body>.",
        "dark": {
          "--background": "210 45% 6%",
          "--foreground": "214 45% 94%",
          "--card": "210 45% 8%",
          "--card-foreground": "214 45% 94%",
          "--popover": "210 45% 8%",
          "--popover-foreground": "214 45% 94%",
          "--primary": "173 80% 48%",
          "--primary-foreground": "210 45% 8%",
          "--secondary": "210 35% 14%",
          "--secondary-foreground": "214 45% 94%",
          "--muted": "210 35% 14%",
          "--muted-foreground": "214 18% 72%",
          "--accent": "210 35% 14%",
          "--accent-foreground": "214 45% 94%",
          "--destructive": "350 90% 70%",
          "--destructive-foreground": "210 45% 8%",
          "--border": "210 30% 20%",
          "--input": "210 30% 20%",
          "--ring": "173 80% 48%",
          "--radius": "0.75rem"
        }
      },

      "semantic_tokens": {
        "app": {
          "app_bg": "var(--background)",
          "app_surface": "var(--card)",
          "app_surface_2": "hsl(210 35% 14%)",
          "app_border": "var(--border)",
          "app_text": "var(--foreground)",
          "app_text_muted": "hsl(214 18% 72%)"
        },
        "ide": {
          "editor_bg": "#0F1620",
          "editor_gutter_bg": "#0B0F14",
          "console_bg": "#0B0F14",
          "code_viewer_bg": "#0F1620",
          "selection_bg": "rgba(45, 212, 191, 0.18)",
          "caret": "#E6EDF6"
        }
      }
    },

    "radius_shadow": {
      "radius": {
        "sm": "6px",
        "md": "10px",
        "lg": "14px"
      },
      "shadow": {
        "panel": "0 10px 30px rgba(0,0,0,0.35)",
        "panel_soft": "0 6px 18px rgba(0,0,0,0.28)",
        "focus_glow": "0 0 0 4px rgba(45, 212, 191, 0.18)"
      },
      "borders": {
        "hairline": "1px solid hsl(var(--border))",
        "hairline_soft": "1px solid rgba(36, 52, 71, 0.65)"
      }
    },

    "spacing": {
      "page_max": "max-w-[1200px]",
      "gutter": "px-4 sm:px-6 lg:px-8",
      "section_y": "py-14 sm:py-18 lg:py-24",
      "panel_gap": "gap-3 sm:gap-4",
      "ide_padding": "p-3 sm:p-4"
    },

    "texture_and_gradients": {
      "grain": {
        "approach": "CSS pseudo-element overlay (preferred) OR subtle background image.",
        "css_snippet": ".app-grain::before{content:'';position:fixed;inset:0;pointer-events:none;z-index:0;background-image:url('https://images.pexels.com/photos/17896349/pexels-photo-17896349.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940');background-size:cover;opacity:.035;mix-blend-mode:soft-light;filter:grayscale(1) contrast(1.1);}",
        "note": "Keep opacity 0.02–0.05. Ensure panels remain readable."
      },
      "allowed_gradients": {
        "hero_backdrop": "radial-gradient(900px circle at 20% 10%, rgba(45,212,191,0.14), transparent 55%), radial-gradient(700px circle at 80% 20%, rgba(96,165,250,0.12), transparent 60%)",
        "restriction": "Gradients only as section backdrops; never on text-heavy panels; never exceed ~20% viewport coverage."
      }
    }
  },

  "layout_system": {
    "global": {
      "navigation": {
        "landing": "Top nav with logo left, Docs/Examples/Pricing, and primary CTA (Sign up).",
        "app": "IDE topbar with workspace name, Run controls, status pill, user menu."
      },
      "grid": {
        "landing": "12-col grid on desktop; 4-col on mobile. Use asymmetrical hero: left copy, right demo card.",
        "app": "CSS grid with resizable panes (shadcn resizable). Desktop-first; collapse sidebar on mobile into Sheet."
      }
    },

    "ide_workspace": {
      "desktop_layout": {
        "structure": "Left sidebar (programs + examples) | Main editor | Right inspector (generated python) | Bottom console.",
        "recommended_grid": "grid-cols-[280px_1fr_360px] with bottom console as resizable horizontal split.",
        "pane_behavior": [
          "Sidebar collapsible (icon-only mode)",
          "Generated Python viewer collapsible (Collapsible)",
          "Console height resizable (Resizable)",
          "On smaller screens: stack editor above console; sidebar in Sheet"
        ]
      },
      "mobile_layout": {
        "structure": "Topbar + Editor + Run bar + Console. Sidebar and Python viewer open via Sheet/Drawer.",
        "priority": ["Editor", "Run", "Console", "History", "Generated Python"]
      }
    }
  },

  "components": {
    "component_path": {
      "shadcn_primary": [
        "/app/frontend/src/components/ui/button.jsx",
        "/app/frontend/src/components/ui/input.jsx",
        "/app/frontend/src/components/ui/textarea.jsx",
        "/app/frontend/src/components/ui/card.jsx",
        "/app/frontend/src/components/ui/tabs.jsx",
        "/app/frontend/src/components/ui/badge.jsx",
        "/app/frontend/src/components/ui/separator.jsx",
        "/app/frontend/src/components/ui/scroll-area.jsx",
        "/app/frontend/src/components/ui/resizable.jsx",
        "/app/frontend/src/components/ui/collapsible.jsx",
        "/app/frontend/src/components/ui/sheet.jsx",
        "/app/frontend/src/components/ui/dialog.jsx",
        "/app/frontend/src/components/ui/dropdown-menu.jsx",
        "/app/frontend/src/components/ui/tooltip.jsx",
        "/app/frontend/src/components/ui/sonner.jsx",
        "/app/frontend/src/components/ui/skeleton.jsx",
        "/app/frontend/src/components/ui/progress.jsx",
        "/app/frontend/src/components/ui/table.jsx"
      ],
      "optional": [
        "Flowbite: pricing cards patterns (only if needed; keep shadcn base)",
        "Framer Motion: subtle entrance + pane transitions"
      ]
    },

    "ide_specific_components_to_build": {
      "Topbar": {
        "description": "Sticky IDE topbar with Run button, status pill, execution time, share/export, user menu.",
        "shadcn": ["button", "badge", "dropdown-menu", "tooltip", "separator"],
        "data_testids": [
          "ide-topbar",
          "run-button",
          "run-status-pill",
          "share-program-button",
          "export-program-button",
          "user-menu-trigger"
        ]
      },
      "ProgramsSidebar": {
        "description": "Left sidebar with Saved Programs list + search + actions (rename/delete) + Example Snippets section.",
        "shadcn": ["scroll-area", "input", "button", "dropdown-menu", "collapsible", "separator"],
        "data_testids": [
          "programs-sidebar",
          "program-search-input",
          "programs-list",
          "program-list-item",
          "program-actions-menu",
          "examples-list",
          "load-example-button"
        ]
      },
      "EnglishEditor": {
        "description": "Large textarea styled like an editor (monospace optional for alignment, but keep English readability). Include placeholder examples.",
        "shadcn": ["textarea", "card"],
        "data_testids": ["english-editor", "english-editor-textarea"]
      },
      "GeneratedPythonViewer": {
        "description": "Collapsible right panel showing generated Python with faux syntax highlighting (token colors via spans).",
        "shadcn": ["collapsible", "scroll-area", "tabs", "button"],
        "data_testids": ["generated-python-panel", "generated-python-toggle", "generated-python-code"]
      },
      "OutputConsole": {
        "description": "Terminal-style console with streaming lines, timestamps optional, and clear error formatting.",
        "shadcn": ["scroll-area", "tabs", "button", "badge"],
        "data_testids": ["output-console", "console-clear-button", "console-copy-button", "console-lines"]
      },
      "PricingCards": {
        "description": "Free vs Pro ($1/mo) cards with current plan badge and subscribe/cancel actions (simulated).",
        "shadcn": ["card", "button", "badge", "separator"],
        "data_testids": [
          "pricing-free-card",
          "pricing-pro-card",
          "subscribe-button",
          "cancel-subscription-button",
          "current-plan-badge"
        ]
      },
      "AuthForms": {
        "description": "Email/password forms with strong focus rings and inline validation.",
        "shadcn": ["card", "input", "label", "button", "alert"],
        "data_testids": [
          "login-form",
          "signup-form",
          "email-input",
          "password-input",
          "auth-submit-button",
          "auth-error-alert"
        ]
      }
    },

    "component_styles": {
      "buttons": {
        "primary": {
          "tone": "Iconic / Action-First",
          "tailwind": "rounded-md bg-primary text-primary-foreground shadow-[0_10px_30px_rgba(0,0,0,0.35)] hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))] focus-visible:ring-offset-0 active:scale-[0.98]",
          "note": "No transition:all. Use transition-colors for hover only."
        },
        "secondary": {
          "tailwind": "rounded-md bg-secondary text-secondary-foreground border border-border hover:bg-secondary/80 active:scale-[0.98]"
        },
        "ghost": {
          "tailwind": "rounded-md hover:bg-accent/40 text-foreground"
        },
        "run_button_microinteraction": {
          "behavior": "When running: show spinner + disable + status pill animates (pulse). On success/error: brief glow on console header.",
          "tailwind": "transition-colors duration-150"
        }
      },

      "inputs": {
        "base": "bg-[hsl(var(--card))] border border-border text-foreground placeholder:text-muted-foreground rounded-md focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))] focus-visible:ring-offset-0",
        "search": "pl-9",
        "validation": {
          "error": "border-[rgba(251,113,133,0.7)] focus-visible:ring-[rgba(251,113,133,0.35)]",
          "success": "border-[rgba(52,211,153,0.7)] focus-visible:ring-[rgba(52,211,153,0.35)]"
        }
      },

      "panels": {
        "ide_panel": "rounded-lg border border-border bg-[rgba(17,26,36,0.72)] backdrop-blur supports-[backdrop-filter]:bg-[rgba(17,26,36,0.55)]",
        "editor": "bg-[#0F1620] border border-[rgba(36,52,71,0.7)] rounded-lg",
        "console": "bg-[#0B0F14] border border-[rgba(36,52,71,0.7)] rounded-lg"
      },

      "badges": {
        "status_running": "bg-[rgba(96,165,250,0.14)] text-[rgba(96,165,250,0.95)] border border-[rgba(96,165,250,0.25)]",
        "status_success": "bg-[rgba(52,211,153,0.14)] text-[rgba(52,211,153,0.95)] border border-[rgba(52,211,153,0.25)]",
        "status_error": "bg-[rgba(251,113,133,0.14)] text-[rgba(251,113,133,0.95)] border border-[rgba(251,113,133,0.25)]"
      }
    }
  },

  "motion": {
    "library": {
      "recommended": "framer-motion",
      "install": "npm i framer-motion",
      "usage": "Use for pane entrance (opacity + y), sidebar collapse, and status pill pulse. Respect prefers-reduced-motion."
    },
    "principles": [
      "Fast UI: 150–200ms for hover/focus color transitions",
      "Pane transitions: 220–280ms ease-out",
      "No layout-jank: avoid animating width on large panes; animate opacity + translate instead",
      "Use subtle pulse only for running state"
    ],
    "micro_interactions": {
      "sidebar_items": "On hover: background tint + left accent bar appears (2px).",
      "console": "On new output: auto-scroll with a gentle fade-in for the last line.",
      "copy_buttons": "On click: show sonner toast 'Copied' and brief icon swap."
    }
  },

  "accessibility": {
    "requirements": [
      "WCAG AA contrast for text on dark surfaces",
      "Visible focus rings (2px) on all interactive elements",
      "Keyboard navigation: sidebar list, menus, dialogs",
      "Respect prefers-reduced-motion",
      "Console errors must not rely on color alone: include icon + label"
    ],
    "aria_notes": [
      "Editor textarea should have aria-label and label",
      "Run button should announce running state",
      "Console region should be aria-live=polite if streaming"
    ]
  },

  "page_blueprints": {
    "landing": {
      "sections": [
        "Hero: left copy + right 'Live demo teaser' card (English prompt + output preview)",
        "Feature bento grid: English-to-Python, Sandbox, Share links, $1/mo Pro",
        "Social proof strip (logos placeholders)",
        "Pricing preview (2 cards)",
        "Footer (docs, status, github)"
      ],
      "hero_background": "Use allowed radial gradient backdrop + grain overlay; keep content on solid surfaces."
    },
    "auth": {
      "layout": "Two-column on desktop: left brand pitch, right auth card. On mobile: stacked.",
      "notes": "Avoid centered text blocks; align left; keep form width ~420px."
    },
    "pricing": {
      "layout": "Centered container but left-aligned text inside cards; show current plan badge; include FAQ accordion."
    },
    "shared_program": {
      "layout": "Read-only view: English prompt + generated python (collapsed by default) + console output snapshot."
    }
  },

  "image_urls": {
    "textures": [
      {
        "category": "grain_overlay",
        "description": "Subtle dark texture overlay for the whole app (very low opacity).",
        "url": "https://images.pexels.com/photos/17896349/pexels-photo-17896349.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
      },
      {
        "category": "optional_organic_texture",
        "description": "Alternative organic texture for landing hero backdrop only (use even lower opacity).",
        "url": "https://images.pexels.com/photos/36299709/pexels-photo-36299709.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
      }
    ]
  },

  "instructions_to_main_agent": {
    "critical": [
      "Remove default CRA App.css centering patterns; do not use .App { text-align:center }.",
      "Set dark theme as default by applying className=\"dark\" at the root (html/body wrapper) and update index.css tokens to match palette.",
      "Use shadcn Resizable for IDE panes; ScrollArea for lists and console.",
      "All interactive + key informational elements MUST include data-testid in kebab-case.",
      "Use sonner for toasts (copy, saved, exported, errors).",
      "Avoid transition: all; use transition-colors/opacity only."
    ],
    "ide_layout_scaffold": {
      "note": "This is layout guidance (not full code).",
      "tailwind_structure": [
        "<div className=\"min-h-screen bg-background text-foreground app-grain\">",
        "  <div className=\"sticky top-0 z-40 border-b border-border bg-[rgba(11,15,20,0.72)] backdrop-blur\">...Topbar...</div>",
        "  <ResizablePanelGroup direction=\"horizontal\" className=\"h-[calc(100vh-56px)]\">",
        "    <ResizablePanel defaultSize={20} minSize={14} className=\"border-r border-border\">...Sidebar...</ResizablePanel>",
        "    <ResizablePanel defaultSize={55} minSize={35} className=\"p-3\">...Editor + Console vertical split...</ResizablePanel>",
        "    <ResizablePanel defaultSize={25} minSize={18} className=\"border-l border-border\">...Generated Python...</ResizablePanel>",
        "  </ResizablePanelGroup>",
        "</div>"
      ]
    },
    "console_line_styles": {
      "stdout": "text-[rgba(230,237,246,0.92)]",
      "stderr": "text-[rgba(251,113,133,0.95)]",
      "meta": "text-[rgba(169,182,199,0.75)]",
      "prompt": "text-[rgba(52,211,153,0.95)]"
    }
  }
}

---

<General UI UX Design Guidelines>  
    - You must **not** apply universal transition. Eg: `transition: all`. This results in breaking transforms. Always add transitions for specific interactive elements like button, input excluding transforms
    - You must **not** center align the app container, ie do not add `.App { text-align: center; }` in the css file. This disrupts the human natural reading flow of text
   - NEVER: use AI assistant Emoji characters like`🤖🧠💭💡🔮🎯📚🎭🎬🎪🎉🎊🎁🎀🎂🍰🎈🎨🎰💰💵💳🏦💎🪙💸🤑📊📈📉💹🔢🏆🥇 etc for icons. Always use **FontAwesome cdn** or **lucid-react** library already installed in the package.json

 **GRADIENT RESTRICTION RULE**
NEVER use dark/saturated gradient combos (e.g., purple/pink) on any UI element.  Prohibited gradients: blue-500 to purple 600, purple 500 to pink-500, green-500 to blue-500, red to pink etc
NEVER use dark gradients for logo, testimonial, footer etc
NEVER let gradients cover more than 20% of the viewport.
NEVER apply gradients to text-heavy content or reading areas.
NEVER use gradients on small UI elements (<100px width).
NEVER stack multiple gradient layers in the same viewport.

**ENFORCEMENT RULE:**
    • Id gradient area exceeds 20% of viewport OR affects readability, **THEN** use solid colors

**How and where to use:**
   • Section backgrounds (not content backgrounds)
   • Hero section header content. Eg: dark to light to dark color
   • Decorative overlays and accent elements only
   • Hero section with 2-3 mild color
   • Gradients creation can be done for any angle say horizontal, vertical or diagonal

- For AI chat, voice application, **do not use purple color. Use color like light green, ocean blue, peach orange etc**

</Font Guidelines>

- Every interaction needs micro-animations - hover states, transitions, parallax effects, and entrance animations. Static = dead. 
   
- Use 2-3x more spacing than feels comfortable. Cramped designs look cheap.

- Subtle grain textures, noise overlays, custom cursors, selection states, and loading animations: separates good from extraordinary.
   
- Before generating UI, infer the visual style from the problem statement (palette, contrast, mood, motion) and immediately instantiate it by setting global design tokens (primary, secondary/accent, background, foreground, ring, state colors), rather than relying on any library defaults. Don't make the background dark as a default step, always understand problem first and define colors accordingly
    Eg: - if it implies playful/energetic, choose a colorful scheme
           - if it implies monochrome/minimal, choose a black–white/neutral scheme

**Component Reuse:**
	- Prioritize using pre-existing components from src/components/ui when applicable
	- Create new components that match the style and conventions of existing components when needed
	- Examine existing components to understand the project's component patterns before creating new ones

**IMPORTANT**: Do not use HTML based component like dropdown, calendar, toast etc. You **MUST** always use `/app/frontend/src/components/ui/ ` only as a primary components as these are modern and stylish component

**Best Practices:**
	- Use Shadcn/UI as the primary component library for consistency and accessibility
	- Import path: ./components/[component-name]

**Export Conventions:**
	- Components MUST use named exports (export const ComponentName = ...)
	- Pages MUST use default exports (export default function PageName() {...})

**Toasts:**
  - Use `sonner` for toasts"
  - Sonner component are located in `/app/src/components/ui/sonner.tsx`

Use 2–4 color gradients, subtle textures/noise overlays, or CSS-based noise to avoid flat visuals.
</General UI UX Design Guidelines>
