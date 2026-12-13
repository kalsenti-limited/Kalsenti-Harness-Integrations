return {
  "yetone/avante.nvim",
  event = "VeryLazy",
  version = false,
  build = "make",
  opts = {
    provider = "kalsenti",
    providers = {
      kalsenti = {
        __inherited_from = "openai",
        endpoint = "https://gateway.kalsenti.ai/v1",
        model = "deepseek-v4-1-flash",
        api_key_name = "KALSENTI_API_KEY",
        timeout = 30000,
        extra_request_body = {
          max_tokens = 128000,
        },
      },
    },
  },
  dependencies = {
    "MunifTanjim/nui.nvim",
    "nvim-lua/plenary.nvim",
  },
}
