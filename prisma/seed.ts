import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

async function main() {
  await prisma.settings.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default" },
  })

  const students = [
    {
      tcNo: "13/25",
      rollNo: "25MECH16",
      admissionNo: "16/25",
      studentName: "SHEK MAIDEEN S",
      fatherName: "SYEDALI S",
      nationality: "INDIAN",
      religion: "REFER COMMUNITY CERTIFICATE",
      community: "REFER COMMUNITY CERTIFICATE",
      subcaste: "REFER COMMUNITY CERTIFICATE",
      gender: "MALE",
      dob: "28.06.2007",
      dobWords: "TWENTY EIGHTH-JUNE-TWO THOUSAND AND SEVEN",
      admissionDate: "25.08.2025",
      courseAdmitted: "I YEAR / BE / MECH",
      courseStudied: "I YEAR / BE / MECH (DISCONTINUED)",
      promotionStatus: "REFER MARKSHEET",
      leavingDate: "10.04.2026",
      issueDate: "11.06.2026",
      umisId: "9994501276",
      emisId: "2012929474",
      ccNo: "13",
      department: "Mechanical Engineering",
      studyingDate: "25.08.2025 to 10.04.2026",
      character: "GOOD",
    },
    {
      tcNo: "14/25",
      rollNo: "25CSE05",
      admissionNo: "21/25",
      studentName: "PRIYA DHARSHINI R",
      fatherName: "RAJENDRAN K",
      nationality: "INDIAN",
      religion: "HINDU",
      community: "BC",
      subcaste: "REFER COMMUNITY CERTIFICATE",
      gender: "FEMALE",
      dob: "12.03.2007",
      dobWords: "TWELFTH-MARCH-TWO THOUSAND AND SEVEN",
      admissionDate: "20.08.2025",
      courseAdmitted: "I YEAR / BE / CSE",
      courseStudied: "I YEAR / BE / CSE",
      promotionStatus: "REFER MARKSHEET",
      leavingDate: "15.05.2026",
      issueDate: "16.05.2026",
      umisId: "9994501277",
      emisId: "2012929475",
      ccNo: "14",
      department: "Computer Science and Engineering",
      studyingDate: "20.08.2025 to 15.05.2026",
      character: "GOOD",
    },
    {
      tcNo: "15/25",
      rollNo: "25ECE09",
      admissionNo: "30/25",
      studentName: "ARUN KUMAR M",
      fatherName: "MURUGAN S",
      nationality: "INDIAN",
      religion: "CHRISTIAN",
      community: "BC",
      subcaste: "REFER COMMUNITY CERTIFICATE",
      gender: "MALE",
      dob: "05.11.2006",
      dobWords: "FIFTH-NOVEMBER-TWO THOUSAND AND SIX",
      admissionDate: "18.08.2025",
      courseAdmitted: "I YEAR / BE / ECE",
      courseStudied: "I YEAR / BE / ECE",
      promotionStatus: "REFER MARKSHEET",
      leavingDate: "20.04.2026",
      issueDate: "21.04.2026",
      umisId: "9994501278",
      emisId: "2012929476",
      ccNo: "15",
      department: "Electronics and Communication Engineering",
      studyingDate: "18.08.2025 to 20.04.2026",
      character: "GOOD",
    },
  ]

  for (const s of students) {
    await prisma.student.upsert({
      where: { rollNo: s.rollNo },
      update: s,
      create: s,
    })
  }

  console.log("Seeded settings and", students.length, "students")
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
