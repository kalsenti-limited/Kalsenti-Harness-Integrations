"""Kalsenti provider profile for Hermes Agent.

Fields match hermes-agent's ProviderProfile (verified against 0.19.0). The
model list is the public catalog; Hermes' live /models probe adds any private
models the key can reach.
"""

import os

from providers import register_provider
from providers.base import ProviderProfile

_PUBLIC_MODELS = (
    "deepseek-v4-1-flash",
    "deepseek-v4-1-flash-abliterated",
    "glm-5-3-abliterated",
    "glm-5-3-flash-abliterated",
)

kalsenti = ProviderProfile(
    name="kalsenti",
    aliases=("kalsenti-ai",),
    display_name="Kalsenti",
    description="Kalsenti — one gateway for hosted and open models",
    signup_url="https://kalsenti.ai/get-started",
    env_vars=("KALSENTI_API_KEY",),
    # Same override as the other Kalsenti integrations, for local testing.
    base_url=os.environ.get("KALSENTI_GATEWAY_URL", "https://gateway.kalsenti.ai/v1").rstrip("/"),
    auth_type="api_key",
    default_aux_model="deepseek-v4-1-flash",
    fallback_models=_PUBLIC_MODELS,
    supports_vision=True,
    default_headers={},
)

register_provider(kalsenti)