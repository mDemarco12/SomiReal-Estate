const somiThemes={
  "terminal": {
    "name": "Terminal",
    "scheme": "dark",
    "vars": {
      "bg": "#0d1015",
      "panel": "#141922",
      "panel-2": "#1a212c",
      "line": "#232c39",
      "ink": "#e8e3d6",
      "muted": "#8b94a3",
      "faint": "#778293",
      "amber": "#e0a83b",
      "amber-dim": "#8a6a24",
      "up": "#4fb477",
      "down": "#e5484d",
      "blue": "#4a90d9",
      "violet": "#9a8cf0",
      "peach": "#d97757",
      "cyan": "#00FFFF",
      "tape-bg": "#0a0d12"
    }
  },
  "mocha": {
    "name": "Catppuccin Mocha",
    "scheme": "dark",
    "vars": {
      "bg": "#181825",
      "panel": "#1e1e2e",
      "panel-2": "#313244",
      "line": "#45475a",
      "ink": "#cdd6f4",
      "muted": "#a6adc8",
      "faint": "#83869b",
      "amber": "#cba6f7",
      "amber-dim": "#7f849c",
      "up": "#a6e3a1",
      "down": "#f38ba8",
      "blue": "#89b4fa",
      "violet": "#b4befe",
      "peach": "#fab387",
      "cyan": "#89dceb",
      "tape-bg": "#11111b"
    }
  },
  "macchiato": {
    "name": "Catppuccin Macchiato",
    "scheme": "dark",
    "vars": {
      "bg": "#1e2030",
      "panel": "#24273a",
      "panel-2": "#363a4f",
      "line": "#494d64",
      "ink": "#cad3f5",
      "muted": "#a5adcb",
      "faint": "#8a8ea4",
      "amber": "#c6a0f6",
      "amber-dim": "#8087a2",
      "up": "#a6da95",
      "down": "#ed8796",
      "blue": "#8aadf4",
      "violet": "#b7bdf8",
      "peach": "#f5a97f",
      "cyan": "#91d7e3",
      "tape-bg": "#181926"
    }
  },
  "frappe": {
    "name": "Catppuccin Frapp\u00e9",
    "scheme": "dark",
    "vars": {
      "bg": "#292c3c",
      "panel": "#303446",
      "panel-2": "#414559",
      "line": "#51576d",
      "ink": "#c6d0f5",
      "muted": "#a5adce",
      "faint": "#979cb0",
      "amber": "#ca9ee6",
      "amber-dim": "#838ba7",
      "up": "#a6d189",
      "down": "#e78284",
      "blue": "#8caaee",
      "violet": "#babbf1",
      "peach": "#ef9f76",
      "cyan": "#99d1db",
      "tape-bg": "#232634"
    }
  },
  "latte": {
    "name": "Catppuccin Latte",
    "scheme": "light",
    "vars": {
      "bg": "#dce0e8",
      "panel": "#eff1f5",
      "panel-2": "#e6e9ef",
      "line": "#ccd0da",
      "ink": "#4c4f69",
      "muted": "#595c70",
      "faint": "#5e6376",
      "amber": "#8839ef",
      "amber-dim": "#8c8fa1",
      "up": "#40a02b",
      "down": "#d20f39",
      "blue": "#1e66f5",
      "violet": "#7287fd",
      "peach": "#fe640b",
      "cyan": "#179299",
      "tape-bg": "#e6e9ef"
    }
  }
};
let palette
function pickTheme(key){
 if(!Object.hasOwn(somiThemes,key))key='terminal'
 palette=somiThemes[key]
 const doc=document.documentElement
 doc.dataset.theme=key
 doc.dataset.scheme=palette.scheme
 doc.style.colorScheme=palette.scheme
 for(const [name,value] of Object.entries(palette.vars))doc.style.setProperty('--'+(name==='panel'?'surface':name),value)
 document.querySelector('meta[name="theme-color"]').content=palette.vars.panel
 try{localStorage.setItem('somiEstateTheme',key)}catch{}
}
let lastTheme='terminal'
try{lastTheme=localStorage.getItem('somiEstateTheme')||lastTheme}catch{}
pickTheme(lastTheme)
