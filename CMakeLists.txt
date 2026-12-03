cmake_minimum_required(VERSION 3.16)
project(reach LANGUAGES NONE)

# Crée une commande qui lance "docker compose ..." depuis la racine du projet
function(compose_target name)
  add_custom_target(${name}
    COMMAND docker compose ${ARGN}
    WORKING_DIRECTORY ${CMAKE_SOURCE_DIR}
    USES_TERMINAL
    VERBATIM
  )
endfunction()

compose_target(check config --quiet)
compose_target(up up -d --build)
compose_target(down down)
compose_target(restart restart)
compose_target(restart-api restart fastapi)
compose_target(restart-caddy restart caddy)
compose_target(ps ps)
compose_target(logs logs -f)
compose_target(psql exec postgresql sh -c "psql -U \"$POSTGRES_USER\" -d \"$POSTGRES_DB\"")
