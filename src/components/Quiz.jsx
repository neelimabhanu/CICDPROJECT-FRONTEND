import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { quizAttemptsAPI, quizzesAPI } from '../services/api'; // ← ONLY ONCE!

const Quiz = ({ user }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuizData();
  }, [id]);

  const fetchQuizData = async () => {
    try {
      const response = await quizzesAPI.getById(id);
      setQuiz(response.data);
      setQuestions(JSON.parse(response.data.questions));
    } catch (error) {
      console.error('Error fetching quiz:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSelect = (questionIndex, optionIndex) => {
    if (!submitted) {
      setAnswers(prev => ({
        ...prev,
        [questionIndex]: optionIndex
      }));
    }
  };

  const calculateScore = () => {
    let correct = 0;
    questions.forEach((question, index) => {
      if (answers[index] === question.correctAnswer) {
        correct++;
      }
    });
    return correct;
  };

  const handleSubmit = async () => {
    const calculatedScore = calculateScore();
    setScore(calculatedScore);
    setSubmitted(true);
    
    if (user) {
      try {
        const quizAttempt = {
          student: { id: user.id },
          quiz: { id: parseInt(id) },
          score: calculatedScore,
          maxScore: questions.length,
          answers: JSON.stringify(Object.entries(answers).map(([qIndex, aIndex]) => ({
            questionIndex: parseInt(qIndex),
            selectedAnswer: aIndex
          })))
        };
        
        await quizAttemptsAPI.create(quizAttempt);
      } catch (error) {
        console.error('Error saving quiz attempt:', error);
      }
    }
  };

  const handleRetry = () => {
    setAnswers({});
    setSubmitted(false);
    setScore(0);
  };

  if (loading) {
    return <div className="container">Loading quiz...</div>;
  }

  if (!quiz) {
    return <div className="container">Quiz not found.</div>;
  }

  return (
    <div className="container">
      <div className="quiz-container">
        <h1>{quiz.title}</h1>
        
        {!submitted ? (
          <>
            <div className="quiz-questions">
              {questions.map((question, qIndex) => (
                <div key={qIndex} className="quiz-question card">
                  <h3>Question {qIndex + 1}: {question.question}</h3>
                  <ul className="quiz-options">
                    {question.options.map((option, oIndex) => (
                      <li
                        key={oIndex}
                        className={`quiz-option ${
                          answers[qIndex] === oIndex ? 'selected' : ''
                        }`}
                        onClick={() => handleAnswerSelect(qIndex, oIndex)}
                      >
                        {option}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            
            <button 
              onClick={handleSubmit} 
              className="btn btn-primary"
              disabled={Object.keys(answers).length !== questions.length}
            >
              Submit Answers
            </button>
          </>
        ) : (
          <div className="quiz-results card">
            <h2>Quiz Results</h2>
            <p>Your score: {score} out of {questions.length}</p>
            <p>Percentage: {Math.round((score / questions.length) * 100)}%</p>
            
            <div className="detailed-results">
              <h3>Question Review:</h3>
              {questions.map((question, qIndex) => (
                <div key={qIndex} className="question-review">
                  <p><strong>Question {qIndex + 1}:</strong> {question.question}</p>
                  <p>Your answer: {question.options[answers[qIndex]]}</p>
                  <p>Correct answer: {question.options[question.correctAnswer]}</p>
                  <p className={answers[qIndex] === question.correctAnswer ? 'correct' : 'incorrect'}>
                    {answers[qIndex] === question.correctAnswer ? '✓ Correct' : '✗ Incorrect'}
                  </p>
                </div>
              ))}
            </div>
            
            <div className="quiz-actions">
              <button onClick={handleRetry} className="btn btn-secondary">
                Try Again
              </button>
              <button 
                onClick={() => navigate(-1)} 
                className="btn btn-primary"
              >
                Back to Course
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Quiz;