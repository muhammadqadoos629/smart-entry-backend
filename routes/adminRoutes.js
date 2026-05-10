const express = require("express");
const router = express.Router();
const db = require("../config/db");


// ===============================
// CREATE TEST
// ===============================
router.post("/tests", (req, res) => {

    const { title } = req.body;

    const sql = "INSERT INTO tests (title) VALUES (?)";

    db.query(sql, [title], (err, result) => {

        if (err) {
            return res.status(500).json({
                success: false,
                message: "Error creating test"
            });
        }

        res.json({
            success: true,
            message: "Test created successfully",
            test_id: result.insertId
        });

    });

});


// ===============================
// UPDATE QUESTION
// ===============================
router.put("/questions/:id", (req, res) => {

    const id = req.params.id;

    const {
        question_text,
        option_a,
        option_b,
        option_c,
        option_d,
        correct_option
    } = req.body;

    const sql = `
        UPDATE questions 
        SET question_text=?, option_a=?, option_b=?, option_c=?, option_d=?, correct_option=?
        WHERE question_id=?
    `;

    db.query(sql, [
        question_text,
        option_a,
        option_b,
        option_c,
        option_d,
        correct_option,
        id
    ], (err) => {

        if (err) {
            return res.status(500).json({
                success: false,
                message: "Error updating question"
            });
        }

        res.json({
            success: true,
            message: "Question updated successfully"
        });

    });

});


// ===============================
// DELETE QUESTION
// ===============================
router.delete("/questions/:id", (req, res) => {

    const id = req.params.id;

    const sql = "DELETE FROM questions WHERE question_id=?";

    db.query(sql, [id], (err) => {

        if (err) {
            return res.status(500).json({
                success: false,
                message: "Error deleting question"
            });
        }

        res.json({
            success: true,
            message: "Question deleted successfully"
        });

    });

});


// ===============================
// VIEW ALL ATTEMPTS
// ===============================
router.get("/attempts", (req, res) => {

    const sql = `
        SELECT * FROM attempts
        ORDER BY attempt_id DESC
    `;

    db.query(sql, (err, result) => {

        if (err) {
            return res.status(500).json({
                success: false,
                message: "Error fetching attempts"
            });
        }

        res.json({
            success: true,
            data: result
        });

    });

});

module.exports = router;