import { useEffect, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function App() {
  const [student, setStudent] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);

  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);

  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});

  const [timeLeft, setTimeLeft] = useState(60);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  // Fetch subjects after login
  useEffect(() => {
    if (loggedIn) {
      fetch("http://localhost:5000/subjects")
        .then((res) => res.json())
        .then(setSubjects)
        .catch(() => toast.error("Failed to load subjects"));
    }
  }, [loggedIn]);

  // Fetch questions when subject selected
  useEffect(() => {
    if (selectedSubject) {
      fetch(`http://localhost:5000/questions/${selectedSubject}`)
        .then((res) => res.json())
        .then(setQuestions)
        .catch(() => toast.error("Failed to load questions"));
    }
  }, [selectedSubject]);

  // Timer
  useEffect(() => {
    if (!selectedSubject || submitted) return;

    if (timeLeft === 0) handleSubmit();

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, selectedSubject, submitted]);

  // Select answer
  const handleSelect = (qid, option) => {
    setAnswers({ ...answers, [qid]: option });
  };

  // Submit exam
  const handleSubmit = () => {
    let newScore = 0;

    questions.forEach((q) => {
      const selected = answers[q.id];

      const correct =
        q.correct_answer === "A"
          ? q.option_a
          : q.correct_answer === "B"
          ? q.option_b
          : q.correct_answer === "C"
          ? q.option_c
          : q.correct_answer === "D"
          ? q.option_d
          : q.correct_answer;

      if (selected === correct) newScore++;
    });

    setScore(newScore);
    setSubmitted(true);
    toast.success("Exam submitted successfully!");
  };

  // ---------------- LOGIN SCREEN ----------------
  if (!loggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-indigo-500 to-purple-600">
        <ToastContainer />
        <div className="bg-white p-8 rounded-xl shadow-xl text-center">
          <h1 className="text-2xl font-bold mb-4">Student Login</h1>

          <input
            type="text"
            placeholder="Enter your name"
            value={student}
            onChange={(e) => setStudent(e.target.value)}
            className="border p-2 rounded w-full mb-4"
          />

          <button
            onClick={() => {
              if (!student) return toast.error("Enter name first");
              setLoggedIn(true);
            }}
            className="bg-indigo-600 text-white px-4 py-2 rounded"
          >
            Start Exam
          </button>
        </div>
      </div>
    );
  }

  // ---------------- SUBJECT SELECTION ----------------
  if (!selectedSubject) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-green-400 to-blue-500">
        <ToastContainer />
        <div className="bg-white p-8 rounded-xl shadow-xl text-center">
          <h2 className="text-2xl font-bold mb-4">Welcome, {student}</h2>
          <h3 className="mb-4">Select Subject</h3>

          <div className="space-y-3">
            {subjects.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelectedSubject(s.id)}
                className="block w-full bg-blue-600 text-white py-2 rounded"
              >
                {s.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ---------------- EXAM SCREEN ----------------
  return (
    <div className="min-h-screen bg-gradient-to-r from-indigo-500 to-purple-600 p-6 text-white">
      <ToastContainer />

      <h1 className="text-3xl font-bold text-center mb-4">Online Exam</h1>

      {!submitted && (
        <h2 className="text-xl text-center mb-6">
          Time Left: {timeLeft} seconds
        </h2>
      )}

      {!submitted ? (
        <div className="max-w-2xl mx-auto space-y-6">
          {questions.map((q, index) => (
            <div key={q.id} className="bg-white text-black p-4 rounded-xl shadow">
              <p className="font-semibold mb-2">
                {index + 1}. {q.question_text}
              </p>

              {[q.option_a, q.option_b, q.option_c, q.option_d].map(
                (opt, i) => (
                  <label key={i} className="block">
                    <input
                      type="radio"
                      name={`q${q.id}`}
                      value={opt}
                      onChange={() => handleSelect(q.id, opt)}
                      className="mr-2"
                    />
                    {opt}
                  </label>
                )
              )}
            </div>
          ))}

          <button
            onClick={handleSubmit}
            className="w-full bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg"
          >
            Submit Exam
          </button>
        </div>
      ) : (
        <div className="text-center mt-10">
          <h2 className="text-2xl font-bold">
            {student}, Your Score: {score} / {questions.length}
          </h2>
        </div>
      )}
    </div>
  );
}

export default App;
