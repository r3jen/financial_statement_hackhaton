export const theme = {
  elementStyling: {
    cards: {
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      border: "none",
      shadow: "0 8px 32px rgba(102, 126, 234, 0.3)",
      borderRadius: "16px",
      icons: {
        fill: "#ffffff",
        background: "rgba(255, 255, 255, 0.1)"
      },
      content: {
        textPrimary: "#ffffff",
        textSecondary: "rgba(255, 255, 255, 0.8)"
      }
    },
    buttons: {
      primary: {
        background: "linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%)",
        text: "#ffffff",
        border: "none",
        hover: {
          background: "linear-gradient(135deg, #ee5a24 0%, #ff6b6b 100%)",
          text: "#ffffff"
        },
        active: {
          background: "linear-gradient(135deg, #d63031 0%, #ee5a24 100%)"
        },
        disabled: {
          background: "linear-gradient(135deg, #b2bec3 0%, #95a5a6 100%)",
          text: "#ffffff"
        },
        focus: {
          outline: "3px solid #00d2d3"
        }
      }
    },
    navigation: {
      sidebar: {
        background: "linear-gradient(180deg, #2c3e50 0%, #34495e 100%)",
        icon: "#ecf0f1",
        hover: {
          background: "rgba(52, 152, 219, 0.2)",
          icon: "#3498db"
        },
        active: {
          background: "linear-gradient(135deg, #3498db 0%, #2980b9 100%)",
          icon: "#ffffff"
        }
      }
    },
    charts: {
      bar: {
        fill: "linear-gradient(135deg, #00d2d3 0%, #54a0ff 100%)"
      },
      line: {
        color: "#ff6b6b",
        highlight: "#00d2d3"
      },
      gradient: {
        type: "linear-gradient",
        direction: "135deg",
        startColor: "#667eea",
        endColor: "#764ba2"
      }
    },
    typography: {
      title: {
        fontSize: "20px",
        fontWeight: "700",
        color: "#2c3e50"
      },
      subtitle: {
        fontSize: "16px",
        color: "#7f8c8d"
      },
      caption: {
        fontSize: "14px",
        color: "#95a5a6"
      }
    },
    progressIndicators: {
      cart: {
        percentageColor: "#00d2d3",
        trackColor: "#ecf0f1"
      }
    }
  },
  effects: {
    shadows: {
      card: "0 8px 32px rgba(102, 126, 234, 0.3)",
      hoverCard: "0 16px 48px rgba(102, 126, 234, 0.4)"
    },
    borderRadius: {
      card: "16px",
      button: "12px",
      input: "8px"
    },
    hoverStates: {
      card: {
        shadow: "0 16px 48px rgba(102, 126, 234, 0.4)"
      },
      button: {
        background: "linear-gradient(135deg, #ee5a24 0%, #ff6b6b 100%)"
      }
    }
  },
  componentStates: {
    card: {
      default: {
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        border: "none"
      },
      hover: {
        shadow: "0 16px 48px rgba(102, 126, 234, 0.4)"
      }
    },
    button: {
      default: {
        background: "linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%)",
        text: "#ffffff"
      },
      hover: {
        background: "linear-gradient(135deg, #ee5a24 0%, #ff6b6b 100%)"
      },
      active: {
        background: "linear-gradient(135deg, #d63031 0%, #ee5a24 100%)"
      },
      disabled: {
        background: "linear-gradient(135deg, #b2bec3 0%, #95a5a6 100%)",
        text: "#ffffff"
      },
      focus: {
        outline: "3px solid #00d2d3"
      }
    }
  },
  // Tambahan warna untuk variasi
  colors: {
    primary: "#667eea",
    secondary: "#764ba2",
    accent: "#ff6b6b",
    success: "#00d2d3",
    warning: "#feca57",
    danger: "#ff6b6b",
    info: "#54a0ff",
    light: "#ecf0f1",
    dark: "#2c3e50",
    white: "#ffffff",
    gradients: {
      primary: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      secondary: "linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%)",
      success: "linear-gradient(135deg, #00d2d3 0%, #54a0ff 100%)",
      warning: "linear-gradient(135deg, #feca57 0%, #ff9ff3 100%)",
      danger: "linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%)"
    }
  }
};

export type Theme = typeof theme;
