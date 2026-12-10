create database if not exists musiclone;
use musiclone;

create table if not exists usuario(
    id_usuarios int primary key auto_increment,
    nombre_usuario varchar(25),
    correo_usuario varchar(50) unique not null,
    CHECK (REGEXP_LIKE(correo_usuario, '^[a-zA-Z0-9._%+-]*[a-zA-Z]+[a-zA-Z0-9._%+-]*@[a-zA-Z0-9.-]*[a-zA-Z]+[a-zA-Z0-9.-]*\.[a-zA-Z]{2,}$'));
);
insert * from usuario
values (1, "Juan de la hoya", "juan@gamil.com");

host=db.iwdwzxhkkeuyzpicijbr.supabase.co
port=5432
database=postgres
user=postgres