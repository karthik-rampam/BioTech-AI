def evaluate_result(result: str):
    if "successful" in result.lower():
        return "Good job! You performed the experiment correctly."
    return "Please review the steps and try again."
