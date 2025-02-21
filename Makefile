# Make commands for development
# 
# `make requirements.flag` install required Python modules.
# `make build` generates required migrations.
# `make run` runs the server, listening on port 8000.

PIP=pip
PYTHON=python
CELERY=celery

build: requirements.flag
	$(PYTHON) ./manage.py makemigrations

requirements.flag: requirements.txt
	$(PIP) install -r requirements.txt
	touch requirements.flag

requirements.txt: requirements.in
	$(PIP) install -r requirements.in
	echo "# GENERATED FROM requirements.in.  DO NOT EDIT DIRECTLY." > requirements.txt
	$(PIP) freeze >> requirements.txt

run: build
	$(PYTHON) ./manage.py migrate
	$(PYTHON) ./manage.py collectstatic --noinput
	(. ./.env; $(PYTHON) ./manage.py runserver)

celery: build
	(. ./.env; $(CELERY) -A travelapp worker -l debug -P solo)

celery-beat: build
	$(CELERY) -A travelapp beat -l debug
