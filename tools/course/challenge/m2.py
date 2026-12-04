"""30-Day Challenge, Week 1: Find and Frame."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parents[1])); sys.path.insert(0, str(pathlib.Path(__file__).parent))
from days import day, checkpoint
POS = 2
OBJECTIVES = ["Write a promise and listen before diagnosing","Separate facts from stories and name the owner","Find the purpose and the safeguards"]
LESSONS = [day(n) for n in range(1, 8)] + [checkpoint(1, "1 to 7")]
