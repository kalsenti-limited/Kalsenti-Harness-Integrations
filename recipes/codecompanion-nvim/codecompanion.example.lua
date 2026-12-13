return {
  "olimorris/codecompanion.nvim",
  dependencies = {
    "nvim-lua/plenary.nvim",
    "nvim-treesitter/nvim-treesitter",
  },
  opts = {
    strategies = {
      chat = { adapter = "kalsenti" },
      inline = { adapter = "kalsenti" },
    },
    adapters = {
      http = {
        kalsenti = function()
          return require("codecompanion.adapters").extend("openai_compatible", {
            env = {
              url = "https://gateway.kalsenti.ai",
              api_key = "KALSENTI_API_KEY",
            },
            schema = {
              model = {
                default = "deepseek-v4-1-flash",
              },
            },
          })
        end,
      },
    },
  },
}
