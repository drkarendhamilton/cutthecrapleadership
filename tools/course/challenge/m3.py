"""30-Day Challenge, Week 2: Look Closer."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parents[1])); sys.path.insert(0, str(pathlib.Path(__file__).parent))
from days import day, checkpoint
POS = 3
OBJECTIVES = ["Watch the real work and measure the friction","Test your favorite assumption and check fairness","Choose the smallest useful cut"]
LESSONS = [day(n) for n in range(8, 15)] + [checkpoint(2, "8 to 14")]
