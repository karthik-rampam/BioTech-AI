BLOCKED_KEYWORDS = ["harmful", "toxic", "dangerous chemical"]

def is_safe(question):
    return not any(word in question.lower() for word in BLOCKED_KEYWORDS)
