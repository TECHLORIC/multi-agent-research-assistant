class ApplicationError(Exception):
    """Base exception for errors that are safe to return to API clients."""


class ConfigurationError(ApplicationError):
    pass


class ProviderError(ApplicationError):
    pass


class InvalidModelOutputError(ApplicationError):
    pass
