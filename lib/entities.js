export const ENTITIES = {
  teachers: {
    title: "Учителя", table: "teachers",
    columns: [["id","ID"],["full_name","ФИО"],["phone","Телефон"],["subject_names","Предметы"]],
    joins: "LEFT JOIN teacher_subjects ts ON ts.teacher_id = t.id LEFT JOIN subjects subject ON subject.id = ts.subject_id",
    select: "STRING_AGG(DISTINCT subject.name, ', ' ORDER BY subject.name) AS subject_names",
    groupBy: "t.id",
    search: ["full_name","phone"], fields: [
      {name:"full_name",label:"ФИО учителя",type:"text",required:true,max:100},
      {name:"phone",label:"Телефон",type:"tel",required:false,max:20},
      {name:"subject_ids",label:"Предметы",type:"multiselect",required:false,options:["subjects","name"]}
    ]
  },
  rooms: {
    title: "Кабинеты", table: "rooms", columns: [["id","ID"],["number","Номер кабинета"],["capacity","Вместимость"]],
    search: ["number"], fields: [
      {name:"number",label:"Номер кабинета",type:"text",required:true,max:10},
      {name:"capacity",label:"Вместимость",type:"number",required:true,min:1}
    ]
  },
  classes: {
    title: "Классы", table: "classes", columns: [["id","ID"],["name","Название"],["teacher_name","Классный руководитель"]],
    search: ["name"], joins:"LEFT JOIN teachers teacher ON teacher.id = t.teacher_id",
    select:"teacher.full_name AS teacher_name",
    fields: [
      {name:"name",label:"Название класса",type:"text",required:true,max:5},
      {name:"teacher_id",label:"Классный руководитель",type:"select",required:false,options:["teachers","full_name"]}
    ]
  },
  students: {
    title: "Ученики", table: "students", columns: [["id","ID"],["full_name","ФИО ученика"],["birth_date","Дата рождения"],["class_name","Класс"]],
    search: ["full_name"], joins:"LEFT JOIN classes school_class ON school_class.id = t.class_id",
    select:"school_class.name AS class_name",
    fields: [
      {name:"full_name",label:"ФИО ученика",type:"text",required:true,max:100},
      {name:"birth_date",label:"Дата рождения",type:"date",required:true},
      {name:"class_id",label:"Класс",type:"select",required:true,options:["classes","name"]}
    ]
  },
  parents: {
    title: "Родители", table: "parents", columns: [["id","ID"],["full_name","ФИО родителя"],["phone","Телефон"],["student_name","Ученик"]],
    search: ["full_name","phone"], joins:"LEFT JOIN students student ON student.id = t.student_id",
    select:"student.full_name AS student_name",
    fields: [
      {name:"full_name",label:"ФИО родителя",type:"text",required:true,max:100},
      {name:"phone",label:"Телефон",type:"tel",required:true,max:20},
      {name:"student_id",label:"Ученик",type:"select",required:true,options:["students","full_name"]}
    ]
  },
  subjects: {
    title: "Предметы", table: "subjects", columns: [["id","ID"],["name","Название предмета"]],
    search: ["name"], fields: [
      {name:"name",label:"Название предмета",type:"text",required:true,max:50}
    ]
  },
  lessons: {
    title: "Расписание", table: "lessons",
    columns: [["id","ID"],["class_name","Класс"],["subject_name","Предмет"],["teacher_name","Учитель"],["room_number","Кабинет"],["weekday_name","День"],["lesson_num","№ урока"]],
    search: [], joins:"LEFT JOIN classes school_class ON school_class.id=t.class_id LEFT JOIN subjects subject ON subject.id=t.subject_id LEFT JOIN teachers teacher ON teacher.id=t.teacher_id LEFT JOIN rooms room ON room.id=t.room_id",
    select:"school_class.name AS class_name, subject.name AS subject_name, teacher.full_name AS teacher_name, room.number AS room_number",
    fields: [
      {name:"class_id",label:"Класс",type:"select",required:true,options:["classes","name"]},
      {name:"subject_id",label:"Предмет",type:"select",required:true,options:["subjects","name"]},
      {name:"teacher_id",label:"Учитель",type:"select",required:true,options:["teachers","full_name"]},
      {name:"room_id",label:"Кабинет",type:"select",required:true,options:["rooms","number"]},
      {name:"weekday",label:"День недели",type:"select",required:true,values:{1:"Понедельник",2:"Вторник",3:"Среда",4:"Четверг",5:"Пятница",6:"Суббота"}},
      {name:"lesson_num",label:"Номер урока",type:"number",required:true,min:1,max:20}
    ]
  },
  grades: {
    title: "Оценки", table: "grades", columns: [["id","ID"],["student_name","Ученик"],["subject_name","Предмет"],["grade","Оценка"],["grade_date","Дата"]],
    search: [], joins:"LEFT JOIN students student ON student.id=t.student_id LEFT JOIN subjects subject ON subject.id=t.subject_id",
    select:"student.full_name AS student_name, subject.name AS subject_name",
    fields: [
      {name:"student_id",label:"Ученик",type:"select",required:true,options:["students","full_name"]},
      {name:"subject_id",label:"Предмет",type:"select",required:true,options:["subjects","name"]},
      {name:"grade",label:"Оценка",type:"select",required:true,values:{2:"2",3:"3",4:"4",5:"5"}},
      {name:"grade_date",label:"Дата выставления",type:"date",required:true}
    ]
  },
  attendance: {
    title: "Посещаемость", table: "attendance", columns: [["id","ID"],["student_name","Ученик"],["visit_date","Дата занятия"],["status","Статус"]],
    search: [], joins:"LEFT JOIN students student ON student.id=t.student_id",
    select:"student.full_name AS student_name",
    fields: [
      {name:"student_id",label:"Ученик",type:"select",required:true,options:["students","full_name"]},
      {name:"visit_date",label:"Дата занятия",type:"date",required:true},
      {name:"status",label:"Статус посещения",type:"select",required:true,values:{"Присутствовал":"Присутствовал","Болел":"Болел","Отсутствовал":"Отсутствовал"}}
    ]
  }
};

export const WEEKDAYS = {1:"Понедельник",2:"Вторник",3:"Среда",4:"Четверг",5:"Пятница",6:"Суббота"};
export const ICONS = ["♙","♟","▦","⌂","♡","▤","◷","★","✓"];
