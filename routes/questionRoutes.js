const express = require("express");
const router = express.Router();
const db = require("../config/db");


// ===============================
// ADD QUESTION
// ===============================
router.post("/questions", (req, res) => {

    const {
        test_id,
        question_text,
        option_a,
        option_b,
        option_c,
        option_d,
        correct_option
    } = req.body;

    const sql = `
        INSERT INTO questions 
        (test_id, question_text, option_a, option_b, option_c, option_d, correct_option)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(sql, [
        test_id,
        question_text,
        option_a,
        option_b,
        option_c,
        option_d,
        correct_option
    ], (err, result) => {

        if (err) {
            console.log(err);
            return res.status(500).json({
                success: false,
                message: "Failed to add question"
            });
        }

        res.json({
            success: true,
            message: "Question added successfully",
            questionId: result.insertId
        });

    });

});


// ===============================
// GET ALL QUESTIONS
// ===============================
router.get("/questions", (req, res) => {

    const sql = "SELECT * FROM questions";

    db.query(sql, (err, result) => {

        if (err) {
            return res.status(500).json({
                success: false,
                message: "Error fetching questions"
            });
        }

        res.json({
            success: true,
            data: result
        });

    });

});


// ===============================
// SUBMIT TEST
// ===============================
router.post("/submit-test", (req, res) => {

    const { test_id, answers } = req.body;

    const sql = "SELECT * FROM questions WHERE test_id = ?";

    db.query(sql, [test_id], (err, questions) => {

        if (err) {
            console.log(err);
            return res.status(500).json({
                success: false,
                message: "Error fetching questions"
            });
        }

        let score = 0;
        let total = questions.length;

        questions.forEach(q => {

            const qid = q.question_id;
            const userAnswer = answers[qid];

            if (userAnswer && userAnswer === q.correct_option) {
                score++;
            }

        });

        res.json({
            success: true,
            message: "Test submitted successfully",
            total_questions: total,
            correct_answers: score,
            percentage: ((score / total) * 100).toFixed(2)
        });

    });

});


// ✔️ MUST BE LAST LINE
module.exports = router;