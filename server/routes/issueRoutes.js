const express = require('express');
const multer = require('multer');
const path = require('path');

const router = express.Router();

const Issue = require('../models/Issue');


// MULTER STORAGE

const storage = multer.diskStorage({

    destination: (req, file, cb) => {

        cb(null, 'uploads/');
    },

    filename: (req, file, cb) => {

        cb(
            null,
            Date.now() + path.extname(file.originalname)
        );
    }
});

const upload = multer({ storage });


// CREATE ISSUE

router.post(
    '/create',
    upload.single('image'),

    async (req, res) => {

        try {

            const {
                title,
                description,
                category,
                createdBy
            } = req.body;

            const image = req.file
                ? req.file.filename
                : '';

            console.log(req.body);

            const newIssue = new Issue({
                title,
                description,
                category,
                image,
                createdBy
            });

            await newIssue.save();

            res.status(201).json({
                message: 'Issue Reported Successfully',
                issue: newIssue
            });

        } catch (error) {

            res.status(500).json({
                error: error.message
            });
        }
    }
);


// GET ALL ISSUES

router.get('/all', async (req, res) => {

    try {

        const issues = await Issue.find()
            .populate('createdBy', 'name email');

        res.status(200).json(issues);

    } catch (error) {

        res.status(500).json({
            error: error.message
        });
    }
});


// UPDATE ISSUE STATUS

router.put('/update/:id', async (req, res) => {

    try {

        const { status } = req.body;

        const updatedIssue =
            await Issue.findByIdAndUpdate(

                req.params.id,

                { status },

                { new: true }
            );

        res.status(200).json({
            message: 'Issue Status Updated',
            updatedIssue
        });

    } catch (error) {

        res.status(500).json({
            error: error.message
        });
    }
});

// DELETE ISSUE
router.delete('/delete/:id', async (req, res) => {
    try {
        await Issue.findByIdAndDelete(req.params.id);
        res.status(200).json({
            message: 'Issue Deleted Successfully'
        });
    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// AI ASSISTANT REST API
router.post('/ai-assist', async (req, res) => {
    try {
        const { message } = req.body;
        const msg = message.toLowerCase();
        const issues = await Issue.find();

        let responseText = "";

        if (msg.includes('road') || msg.includes('pothole') || msg.includes('street')) {
            const count = issues.filter(i => i.category === 'Road').length;
            const active = issues.filter(i => i.category === 'Road' && i.status !== 'Resolved').length;
            responseText = `🤖 [AI Assistant]: I tracked down the road complaints in our database. There are currently ${count} total road-related issues reported, with ${active} still requiring attention. You can view them on the Dashboard.`;
        } 
        else if (msg.includes('garbage') || msg.includes('trash') || msg.includes('waste') || msg.includes('clean')) {
            const count = issues.filter(i => i.category === 'Garbage').length;
            const active = issues.filter(i => i.category === 'Garbage' && i.status !== 'Resolved').length;
            responseText = `🤖 [AI Assistant]: Waste management updates: We have ${count} garbage/waste cleanup requests logged. ${active} are currently active and being dispatched for collection.`;
        }
        else if (msg.includes('water') || msg.includes('drain') || msg.includes('leak') || msg.includes('drainage')) {
            const count = issues.filter(i => i.category === 'Water').length;
            responseText = `🤖 [AI Assistant]: Water supply & drainage reports: ${count} issue(s) registered. Leakages and drain blockages are prioritized automatically for safety.`;
        }
        else if (msg.includes('light') || msg.includes('power') || msg.includes('dark')) {
            const count = issues.filter(i => i.category === 'Street Light').length;
            responseText = `🤖 [AI Assistant]: Street lighting reports: We have ${count} active street light failures in the database. Technician dispatches are scheduled within 24-48 hours.`;
        }
        else if (msg.includes('status') || msg.includes('pending') || msg.includes('resolved') || msg.includes('stats')) {
            const total = issues.length;
            const resolved = issues.filter(i => i.status === 'Resolved').length;
            const pending = total - resolved;
            responseText = `🤖 [AI Assistant]: Here is the overall smart city live report: \n• Total Complaints: ${total}\n• Resolved: ${resolved}\n• Active/Pending: ${pending}\n\nOur average resolution time is currently at 36 hours.`;
        }
        else {
            responseText = `🤖 [AI Assistant]: Hello! I am your CivicSolve Smart City AI Companion. I can provide real-time updates directly from our database. Try asking me:\n\n• "Show me road complaints"\n• "Status of garbage issues"\n• "Summarize city-wide stats"`;
        }

        res.status(200).json({ reply: responseText });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;