import { definePreset } from "@primeuix/themes";
import Aura from "@primeuix/themes/aura";

/**
 * Preset Alfred | bleu corporate, angles stricts (0), prêt light/dark.
 * Les tokens border.radius à 0 se propagent aux composants via form.field / content.
 */
export const AlfredPreset = definePreset(Aura, {
  primitive: {
    borderRadius: {
      none: "0",
      xs: "0",
      sm: "0",
      md: "0",
      lg: "0",
      xl: "0",
    },
  },
  semantic: {
    primary: {
      /* Bleu acier / slate | saturation basse, moins « neon IA ». */
      50: "#eef1f5",
      100: "#d9e0e9",
      200: "#b4c2d3",
      300: "#8a9fb8",
      400: "#5f7a98",
      500: "#3d5a78",
      600: "#2f4a66",
      700: "#253d56",
      800: "#1c3045",
      900: "#142435",
      950: "#0c1722",
      color: "light-dark(#253d56, #5f7a98)",
      contrastColor: "#ffffff",
      hoverColor: "light-dark(#1c3045, #8a9fb8)",
      activeColor: "light-dark(#142435, #b4c2d3)",
    },
    formField: {
      borderRadius: "{border.radius.none}",
      paddingX: "0.875rem",
      paddingY: "0.75rem",
    },
    content: {
      borderRadius: "{border.radius.none}",
    },
    overlay: {
      select: {
        borderRadius: "{border.radius.none}",
      },
      popover: {
        borderRadius: "{border.radius.none}",
      },
      modal: {
        borderRadius: "{border.radius.none}",
      },
    },
    colorScheme: {
      light: {
        /* Gris bleuté (miroir du sombre) | le primary reste le bleu. */
        surface: {
          0: "#f7f8fa",
          50: "#f0f1f4",
          100: "#e8eaee",
          200: "#dde0e5",
          300: "#c5c9d1",
          400: "#8b95a5",
          500: "#5c6570",
          600: "#45505c",
          700: "#2f3842",
          800: "#1a1f26",
          900: "#12161c",
          950: "#0a0e14",
        },
      },
      dark: {
        surface: {
          0: "#ffffff",
          50: "#1a222e",
          100: "#161c26",
          200: "#121820",
          300: "#2a3340",
          400: "#5c6570",
          500: "#8b95a5",
          600: "#a8b0bb",
          700: "#c5c9d1",
          800: "#e8eaed",
          900: "#0a0e14",
          950: "#06080c",
        },
      },
    },
  },
  components: {
    button: {
      root: {
        borderRadius: "{border.radius.none}",
        roundedBorderRadius: "0",
        paddingX: "1.25rem",
        paddingY: "0.75rem",
      },
    },
    card: {
      root: {
        borderRadius: "{border.radius.none}",
      },
    },
    dialog: {
      root: {
        borderRadius: "{border.radius.none}",
      },
    },
    toast: {
      root: {
        borderRadius: "{border.radius.none}",
      },
    },
    inputtext: {
      root: {
        borderRadius: "{border.radius.none}",
      },
    },
    selectbutton: {
      root: {
        borderRadius: "{border.radius.none}",
      },
    },
    togglebutton: {
      root: {
        borderRadius: "{border.radius.none}",
        checkedBackground: "{primary.color}",
        checkedBorderColor: "{primary.color}",
        checkedColor: "#ffffff",
        color: "{text.muted.color}",
      },
      content: {
        borderRadius: "{border.radius.none}",
        checkedBackground: "transparent",
        checkedShadow: "none",
      },
      icon: {
        checkedColor: "#ffffff",
      },
    },
    toggleswitch: {
      root: {
        borderRadius: "0",
        width: "2.75rem",
        height: "1.5rem",
      },
      handle: {
        borderRadius: "0",
        size: "1rem",
      },
    },
  },
});
