const mongoose=require('mongoose');
const departments = [
    {
        name: "CSE",
        subjects: [
            "Programming in C",
            "Data Structures",
            "DBMS",
            "Operating Systems",
            "Computer Networks",
            "Compiler Design",
            "Software Engineering",
            "Java",
            "Web Development",
            "AI & ML",
            "Cloud Computing",
            "Cyber security"
        ]
    },
    {
        name: "IT",
        subjects: [
            "Programming in C",
            "Data Structures",
            "DBMS",
            "Operating Systems",
            "Computer Networks",
            "Software Engineering",
            "Java",
            "Web Development",
            "Cloud Computing",
            "Cyber Security",
            "Compiler Design",
            "AI & ML"
        ]
    },
    {
        name: "ECE",
        subjects: [
            "Digital Electronics",
            "Analog Electronics",
            "Signals & Systems",
            "Communication Engineering",
            "Microprocessors",
            "VLSI",
            "Embedded Systems"
        ]
    },
    {
        name: "EE",
        subjects: [
            "Circuit Theory",
            "Electrical Machines",
            "Power Systems",
            "Control Systems",
            "Power Electronics",
            "Electrical Measurements"
        ]
    },
    {
        name: "CIVIL",
        subjects: [
            "Surveying",
            "Structural Analysis",
            "Fluid Mechanics",
            "Geotechnical Engineering",
            "Concrete Technology",
            "Transportation Engineering",
            "Environmental Engineering"
        ]
    },
    {
        name: "MECHANICAL",
        subjects: [
            "Thermodynamics",
            "Fluid Mechanics",
            "Machine Design",
            "Manufacturing Process",
            "Heat Transfer",
            "Engineering Mechanics"
        ]
    },
    {
        name: "BCA",
        subjects: [
            "Programming in C",
            "Java",
            "Python",
            "DBMS",
            "Operating Systems",
            "Computer Networks",
            "Web Development"
        ]
    },
    {
        name: "CSE AI&ML",
        subjects: [
            "Programming in C",
            "Data Structures",
            "DBMS",
            "Operating Systems",
            "Artificial Intelligence",
            "Machine Learning",
            "Deep Learning",
            "Data Science",
            "Python"
        ]
    },
    {
        name: "CSBS",
        subjects: [
            "Programming in C",
            "Data Structures",
            "DBMS",
            "Business Analytics",
            "Financial Management",
            "Data Science",
            "Machine Learning",
            "Software Engineering"
        ]
    }
];

module.exports = { data: departments };