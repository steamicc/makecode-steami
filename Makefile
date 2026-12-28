.DEFAULT_GOAL = default

default : build
all : setup build

.ONESHELL: # Applies to every targets

include env.mk
include commons.mk
include pxt.mk

# Setup commands
.PHONY: prepare
prepare:
	@echo "Install Git hooks"
	git config core.hooksPath .hooks

.PHONY: setup
setup: deepclean $(PXT) $(PXT_INSTALL_LIBRARIES)
	@echo "Setup makecode-steami"

.PHONY : clean
clean : ;@$(call _clean)

.PHONY : clean-local-certificates
clean-local-certificates : ;@$(call _clean_pxt_steami_backend_certificates)

.PHONY : deepclean
deepclean : ;@$(call _deepclean)

# Create make rule for each PXT command
$(foreach command,$(PXT_COMMANDS),$(eval $(call _call_pxt_command_template,$(command),$(command),$(PXT))))

# Create install rules for each pxt package
$(foreach target,$(PXT_LIBRARIES),$(eval $(call _install_node_package_template,$(target),$(target))))

.PHONY : install-makecode-steami
install-makecode-steami: node_modules/.package-lock.json package-lock.json
	
node_modules/.package-lock.json package-lock.json:
	@$(call install_node_package,.)

# Install pxt CLI
$(PXT) : install-makecode-steami

.NOTPARALLEL : $(PXT) setup

# The connection to the board, shared with the wiki and the Python editor, for the editor extension
CONNECTION := pxt-steami/editor/prepend/board-connection.js
# The short links to the projects, shared with the Python editor
SHARING := pxt-steami/editor/prepend/sharing.js

$(CONNECTION) : pxt-steami/editor/board-connection.mjs pxt-steami/package.json
	cd pxt-steami || exit 1
	node_modules/.bin/esbuild editor/board-connection.mjs --bundle --format=iife --global-name=SteamiBoard --target=es2020 --outfile=editor/prepend/board-connection.js

$(SHARING) : pxt-steami/editor/sharing.mjs pxt-steami/editor/sharing.json pxt-steami/package.json
	cd pxt-steami || exit 1
	node_modules/.bin/esbuild editor/sharing.mjs --bundle --format=iife --global-name=SteamiSharing --target=es2020 --outfile=editor/prepend/sharing.js

buildtarget ci serve staticpkg : $(CONNECTION) $(SHARING) examples

# The pages and the galleries of the examples, from the release that tools/examples/examples.json names.
.PHONY : examples
examples :
	python3 tools/examples/build.py

# A picture of each example for its card, taken in the simulator of static/. Fails when a program does.
.PHONY : pictures
pictures : tools/examples/node_modules
	node tools/examples/pictures.cjs static

# Opens each example in the editor of static/. Fails when the blocks change the program.
.PHONY : round-trip
round-trip : tools/examples/node_modules
	node tools/examples/round-trip.cjs static

# Shares and opens projects in the editor of static/, with the real service, in Docker. Closed or not: see the script.
.PHONY : sharing
sharing : tools/examples/node_modules
	node tools/sharing/try.cjs static

tools/examples/node_modules : tools/examples/package.json tools/examples/package-lock.json
	cd tools/examples && npm ci && npx playwright install chromium

.PHONY : test-usb
test-usb : $(CONNECTION) $(SHARING)
	@cd pxt-steami/editor || exit 1
	node ../node_modules/typescript/bin/tsc || true # the types of the core have known errors
	cd ../.. && node --test pxt-steami/editor/test/*.test.cjs

# Create build rule by aliasing pxt buildtarget command
.PHONY : build
build : buildtarget

# Create package rule by aliasing pxt staticpkg command
.PHONY : package
package : staticpkg
	@# The static site has no translation service: it reads these files.
	mkdir -p static/locales && cp -r pxt-steami/_locales/. static/locales/
	@# For the wiki: makes the .hex file of a program.
	cp pxt-steami/compile.html static/compile.html
	@# The pages without the editor read the texts of the site too. pxt writes embed.js again at each package,
	@# without a semicolon at the end.
	echo ';' >> static/embed.js
	cat pxt-steami/embed-texts.js >> static/embed.js
	node tools/sharing/pages.mjs static
	@# /docs/reference/ leads to /docs/reference.html.
	node tools/site/trailing-slash.mjs static
	@# This page only works with the cloud of MakeCode, and gives the terms of Microsoft.
	rm -f static/codeembed.html

static/target.json : staticpkg

.PHONY : staticserve
staticserve : static/target.json pxt-steami-backend/https/fastify.cert pxt-steami-backend/https/fastify.key pxt-steami-backend/node_modules/.package-lock.json
	@echo "Serve static editor"
	nodemon pxt-steami-backend/server.js

.PHONY : localcertificates
localcertificates: pxt-steami-backend/https/fastify.cert pxt-steami-backend/https/fastify.key pxt-steami-backend/https/rootCA.pem

.PHONY : install-cert-for-local-dev
install-cert-for-local-dev : localcertificates
	@$(call _install_cert_for_local_dev)

pxt-steami-backend/https/fastify.cert pxt-steami-backend/https/fastify.key pxt-steami-backend/https/rootCA.pem & : ;@$(call _generate_localcertificates)

# A useful debug Make Target - found from
# http://lists.gnu.org/archive/html/help-make/2005-08/msg00137.html
.PHONY: printvars
printvars:
	@$(foreach V,$(sort $(.VARIABLES)), \
	$(if $(filter-out environment% default automatic, \
	$(origin $V)),$(warning $V=$($V) ($(value $V)))))

# Affiche toutes les cibles disponibles dans le Makefile
.PHONY: list
list:
	@LC_ALL=C $(MAKE) -pRrq -f $(firstword $(MAKEFILE_LIST)) : 2>/dev/null | awk -v RS= -F: '/(^|\n)# Files(\n|$$)/,/(^|\n)# Finished Make data base/ {if ($$1 !~ "^[#.]") {print $$1}}' | sort | grep -E -v -e '^[^[:alnum:]]' -e '^$@$$'

