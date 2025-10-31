"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Target,
  TrendingUp,
  TrendingDown,
  Trophy,
  RotateCcw,
  Sparkles,
} from "lucide-react";
// import { toast } from "@/components/ui/sonner";
import { toast } from "@/hooks/use-toast";

type Difficulty = "easy" | "medium" | "hard";

interface DifficultyConfig {
  maxAttempts: number;
  label: string;
  color: string;
}

const difficulties: Record<Difficulty, DifficultyConfig> = {
  easy: { maxAttempts: 15, label: "Easy", color: "bg-success" },
  medium: { maxAttempts: 10, label: "Medium", color: "bg-warning" },
  hard: { maxAttempts: 5, label: "Hard", color: "bg-destructive" },
};

export default function NumberGuesser() {
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [secretNumber, setSecretNumber] = useState<number>(0);
  const [guess, setGuess] = useState<string>("");
  const [attempts, setAttempts] = useState<number>(0);
  const [guessHistory, setGuessHistory] = useState<number[]>([]);
  const [gameStatus, setGameStatus] = useState<"playing" | "won" | "lost">(
    "playing"
  );
  const [feedback, setFeedback] = useState<string>("");
  const [feedbackType, setFeedbackType] = useState<
    "" | "high" | "low" | "correct"
  >("");
  const [shake, setShake] = useState(false);

  const maxAttempts = difficulties[difficulty].maxAttempts;

  useEffect(() => {
    initializeGame();
  }, [difficulty]);

  const initializeGame = () => {
    const randomNum = Math.floor(Math.random() * 100) + 1;
    setSecretNumber(randomNum);
    setGuess("");
    setAttempts(0);
    setGuessHistory([]);
    setGameStatus("playing");
    setFeedback("");
    setFeedbackType("");
  };
  
  const validateInput = (value: string): boolean => {
    const num = parseInt(value);
    if (isNaN(num)) {
      toast({
        title: "Invalid Input",
        description: "Please enter a valid number.",
        variant: "destructive",
      });
      return false;
    }
    if (num < 1 || num > 100) {
      toast({
        title: "Out of Range",
        description: "Please enter a number between 1 and 100.",
        variant: "destructive",
      });
      return false;
    }
    if (guessHistory.includes(num)) {
      toast({
        title: "Already Guessed",
        description: "You've already tried this number!",
        variant: "destructive",
      });
      return false;
    }
    return true;
  };

  const handleGuess = () => {
    if (!guess) {
      toast({
        title: "Empty Input",
        description: "Please enter a number to guess.",
        variant: "destructive",
      });
      return;
    }

    if (!validateInput(guess)) {
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }

    const numGuess = parseInt(guess);
    const newAttempts = attempts + 1;
    setAttempts(newAttempts);
    setGuessHistory([...guessHistory, numGuess]);

    if (numGuess === secretNumber) {
      setGameStatus("won");
      setFeedback(
        `🎉 Congratulations! You guessed it in ${newAttempts} ${
          newAttempts === 1 ? "attempt" : "attempts"
        }!`
      );
      setFeedbackType("correct");
      toast({
        title: "Victory!",
        description: `You found the number ${secretNumber}!`,
        className: "bg-success text-success-foreground",
      });
    } else if (newAttempts >= maxAttempts) {
      setGameStatus("lost");
      setFeedback(`Game Over! The secret number was ${secretNumber}.`);
      setFeedbackType("");
    } else {
      setShake(true);
      setTimeout(() => setShake(false), 500);

      if (numGuess > secretNumber) {
        setFeedback("Too High! Try a lower number.");
        setFeedbackType("high");
      } else {
        setFeedback("Too Low! Try a higher number.");
        setFeedbackType("low");
      }
    }

    setGuess("");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && gameStatus === "playing") {
      handleGuess();
    }
  };

  const remainingAttempts = maxAttempts - attempts;
  const progressPercentage = (attempts / maxAttempts) * 100;

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card
        className={`w-full max-w-2xl p-8 shadow-card backdrop-blur-sm bg-card/95 ${
          shake ? "animate-shake" : ""
        }`}
      >
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-primary to-accent mb-4 shadow-glow">
            <Target className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Number Guesser
          </h1>
          <p className="text-muted-foreground">
            Guess the secret number between 1 and 100
          </p>
        </div>

        {/* Difficulty Selection */}
        <div className="flex gap-2 justify-center mb-6">
          {(Object.keys(difficulties) as Difficulty[]).map((level) => (
            <Button
              key={level}
              variant={difficulty === level ? "default" : "outline"}
              size="sm"
              onClick={() => {
                setDifficulty(level);
                initializeGame();
              }}
              className="transition-all cursor-pointer hover:bg"
            >
              {difficulties[level].label}
              <Badge variant="secondary" className="ml-2 text-black">
                {difficulties[level].maxAttempts}
              </Badge>
            </Button>
          ))}
        </div>

        {/* Game Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <Card className="p-4 bg-secondary/50">
            <div className="text-sm text-muted-foreground mb-1">
              Attempts Used
            </div>
            <div className="text-2xl font-bold text-foreground">
              {attempts} / {maxAttempts}
            </div>
          </Card>
          <Card className="p-4 bg-secondary/50">
            <div className="text-sm text-muted-foreground mb-1">Remaining</div>
            <div className="text-2xl font-bold text-primary">
              {remainingAttempts}
            </div>
          </Card>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="h-2 bg-secondary rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                progressPercentage > 80
                  ? "bg-destructive"
                  : progressPercentage > 50
                  ? "bg-warning"
                  : "bg-success"
              }`}
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>

        {/* Feedback */}
        {feedback && (
          <div
            className={`mb-6 p-4 rounded-lg text-center font-medium transition-all ${
              gameStatus === "won"
                ? "bg-success/10 text-success border border-success/20 animate-celebrate"
                : gameStatus === "lost"
                ? "bg-destructive/10 text-destructive border border-destructive/20"
                : feedbackType === "high"
                ? "bg-warning/10 text-warning border border-warning/20"
                : "bg-primary/10 text-primary border border-primary/20"
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              {gameStatus === "won" && <Trophy className="w-5 h-5" />}
              {feedbackType === "high" && <TrendingDown className="w-5 h-5" />}
              {feedbackType === "low" && <TrendingUp className="w-5 h-5" />}
              <span>{feedback}</span>
            </div>
          </div>
        )}

        {/* Input Area */}
        {gameStatus === "playing" ? (
          <div className="flex gap-2 mb-6">
            <Input
              type="number"
              placeholder="Enter your guess (1-100)"
              value={guess}
              onChange={(e) => setGuess(e.target.value)}
              onKeyPress={handleKeyPress}
              min="1"
              max="100"
              className="text-lg focus:ring-primary flex-1 focus:ring-offset-2 focus:ring-1"
              autoFocus
            />
            <Button onClick={handleGuess} size="lg" className="shadow-md">
              <Sparkles className="w-4 h-4 mr-2" />
              Guess
            </Button>
          </div>
        ) : (
          <Button
            onClick={initializeGame}
            size="lg"
            className="w-full mb-6 shadow-md"
            variant="default"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Play Again
          </Button>
        )}

        {/* Guess History */}
        {guessHistory.length > 0 && (
          <div className="mt-6">
            <h3 className="text-sm font-semibold text-muted-foreground mb-3">
              Your Guesses:
            </h3>
            <div className="flex flex-wrap gap-2">
              {guessHistory.map((g, idx) => (
                <Badge
                  key={idx}
                  variant={
                    g === secretNumber
                      ? "default"
                      : g > secretNumber
                      ? "destructive"
                      : "secondary"
                  }
                  className="text-sm px-3 py-1 animate-bounce-in"
                  style={{ animationDelay: `${idx * 0.05}s` }}
                >
                  {g}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
