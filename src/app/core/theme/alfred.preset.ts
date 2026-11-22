import { definePreset } from "@primeuix/themes";
import Aura from "@primeuix/themes/aura";

/**
 * Preset Alfred — bleu corporate, angles stricts (0), prêt light/dark.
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
      50: "{blue.50}",
      100: "{blue.100}",
      200: "{blue.200}",
      300: "{blue.300}",
      400: "{blue.400}",
      500: "{blue.500}",
      600: "{blue.600}",
      700: "{blue.700}",
      800: "{blue.800}",
      900: "{blue.900}",
      950: "{blue.950}",
      /* blue.600+ pour garder un contraste AA avec texte blanc */
      color: "light-dark({blue.600}, {blue.500})",
      contrastColor: "#ffffff",
      hoverColor: "light-dark({blue.700}, {blue.400})",
      activeColor: "light-dark({blue.800}, {blue.300})",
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
        surface: {
          0: "#ffffff",
          50: "{slate.50}",
          100: "{slate.100}",
          200: "{slate.200}",
          300: "{slate.300}",
          400: "{slate.400}",
          500: "{slate.500}",
          600: "{slate.600}",
          700: "{slate.700}",
          800: "{slate.800}",
          900: "{slate.900}",
          950: "{slate.950}",
        },
      },
      dark: {
        surface: {
          0: "#ffffff",
          50: "#1a2740",
          100: "#162236",
          200: "#132033",
          300: "#1e3352",
          400: "#4a6a8a",
          500: "#7a94ad",
          600: "#9bb0c4",
          700: "#c2cfdb",
          800: "#e0e7ee",
          900: "#0b1628",
          950: "#060d18",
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
