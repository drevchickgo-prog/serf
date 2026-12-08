-- Prevent double-booking a class, teacher, or room in the same time slot.
ALTER TABLE public.lessons
  ADD CONSTRAINT lessons_class_slot_unique
  UNIQUE (class_id, weekday, lesson_num);

ALTER TABLE public.lessons
  ADD CONSTRAINT lessons_teacher_slot_unique
  UNIQUE (teacher_id, weekday, lesson_num);

ALTER TABLE public.lessons
  ADD CONSTRAINT lessons_room_slot_unique
  UNIQUE (room_id, weekday, lesson_num);
