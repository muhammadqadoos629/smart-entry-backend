const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");

const db = require("../config/db");


// ===============================
// GET ALL STUDENTS
// ===============================
router.get("/students", (req, res) => {

    const sql = "SELECT * FROM students";

    db.query(sql, (err, result) => {

        if (err) {
            console.log("Database Error:", err);
            return res.status(500).json({
                success: false,
                message: "Error fetching students"
            });
        }

        res.json({
            success: true,
            data: result
        });

    });

});


// ===============================
// REGISTER STUDENT (SECURE)
// ===============================
router.post("/students", async (req, res) => {

    const { full_name, email, password } = req.body;

    if (!full_name || !email || !password) {
        return res.status(400).json({
            success: false,
            message: "All fields are required"
        });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        const sql = `
            INSERT INTO students (full_name, email, password)
            VALUES (?, ?, ?)
        `;

        db.query(sql, [full_name, email, hashedPassword], (err, result) => {

            if (err) {
                console.log("Insert Error:", err);
                return res.status(500).json({
                    success: false,
                    message: "Database insert failed"
                });
            }

            res.json({
                success: true,
                message: "Student registered successfully",
                studentId: result.insertId
            });

        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
});


// ===============================
// LOGIN STUDENT
// ===============================
router.post("/login", (req, res) => {

    const { email, password } = req.body;

    const sql = "SELECT * FROM students WHERE email = ?";

    db.query(sql, [email], async (err, result) => {  // ✅ ARRAY FIX

        if (err) {
            console.log(err);
            return res.status(500).json({
                success: false,
                message: err.message
            });
        }

        if (result.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const user = result[0];

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid password"
            });
        }

        res.json({
            success: true,
            message: "Login successful",
            student: {
                id: user.student_id,
                name: user.full_name,
                email: user.email
            }
        });

    });
});
module.exports = router;